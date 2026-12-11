import { cookies } from "next/headers";
import { NextResponse } from "next/server";

import {
  ACTIVE_ATTEMPT_COOKIE,
  createCookieSafeToken,
  hydrateAttemptFromPayload,
  signAttemptPayload,
  verifyAttemptToken,
} from "@/lib/cbt/attempt-token";
import type { StudentAnswerValue } from "@/lib/cbt/types";

export const dynamic = "force-dynamic";

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await context.params;
    const cookieStore = await cookies();
    const rawToken = cookieStore.get(ACTIVE_ATTEMPT_COOKIE)?.value;
    const payload = verifyAttemptToken(rawToken);
    if (!payload || payload.id !== id) {
      return NextResponse.json({ error: "Attempt not found" }, { status: 404 });
    }
    return NextResponse.json({ attempt: hydrateAttemptFromPayload(payload, rawToken) });
  } catch (err) {
    console.error("GET /api/attempts/[id] error:", err);
    return NextResponse.json({ error: "Failed to load attempt" }, { status: 500 });
  }
}

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await context.params;
    const body = (await req.json().catch(() => ({}))) as {
      attemptToken?: string;
      answers?: Record<string, StudentAnswerValue>;
      flagged?: number[];
    };

    const cookieStore = await cookies();
    const rawToken = body.attemptToken || cookieStore.get(ACTIVE_ATTEMPT_COOKIE)?.value;
    const payload = verifyAttemptToken(rawToken);
    if (!payload || payload.id !== id) {
      return NextResponse.json({ error: "Attempt not found" }, { status: 404 });
    }

    const merged = {
      ...payload,
      answers: body.answers ?? payload.answers ?? {},
      flagged: Array.isArray(body.flagged) ? body.flagged : (payload.flagged ?? []),
    };
    const nextToken = signAttemptPayload(merged);
    return NextResponse.json({ attempt: hydrateAttemptFromPayload(merged, nextToken) });
  } catch (err) {
    console.error("POST /api/attempts/[id] error:", err);
    return NextResponse.json({ error: "Failed to hydrate attempt" }, { status: 500 });
  }
}

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await context.params;
    const body = (await req.json()) as {
      attemptToken?: string;
      answers?: Record<string, StudentAnswerValue>;
      flagged?: number[];
    };

    const cookieStore = await cookies();
    const rawToken = body.attemptToken || cookieStore.get(ACTIVE_ATTEMPT_COOKIE)?.value;
    const payload = verifyAttemptToken(rawToken);
    if (!payload || payload.id !== id) {
      return NextResponse.json({ error: "Attempt not found." }, { status: 404 });
    }

    if (payload.submittedAt != null) {
      return NextResponse.json({ ok: true, submitted: true, attemptToken: rawToken });
    }

    const updatedPayload = {
      ...payload,
      answers: body.answers ?? {},
      flagged: Array.isArray(body.flagged) ? body.flagged : [],
    };
    const nextToken = signAttemptPayload(updatedPayload);

    const response = NextResponse.json({
      ok: true,
      submitted: false,
      attemptToken: nextToken,
    });
    response.cookies.set(
      ACTIVE_ATTEMPT_COOKIE,
      createCookieSafeToken(updatedPayload, nextToken),
      {
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        path: "/",
        maxAge: 60 * 60 * 24 * 7,
      },
    );
    return response;
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to save progress";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
