import { cookies } from "next/headers";
import { NextResponse } from "next/server";

import {
  ACTIVE_ATTEMPT_COOKIE,
  createCookieSafeToken,
  gradeStatelessAttempt,
  verifyAttemptToken,
} from "@/lib/cbt/attempt-token";
import type { StudentAnswerValue } from "@/lib/cbt/types";

export const dynamic = "force-dynamic";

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
      return NextResponse.json({ error: "Attempt not found." }, { status: 404 });
    }

    const answers = body.answers ?? payload.answers ?? {};
    const flagged = Array.isArray(body.flagged) ? body.flagged : (payload.flagged ?? []);
    const { result, updatedPayload, token } = gradeStatelessAttempt(payload, answers, flagged);

    const response = NextResponse.json({ result });
    response.cookies.set(
      ACTIVE_ATTEMPT_COOKIE,
      createCookieSafeToken(updatedPayload, token),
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
    const message = err instanceof Error ? err.message : "Failed to submit attempt";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
