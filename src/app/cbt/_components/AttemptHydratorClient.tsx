"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import { getAttemptRecordById } from "@/lib/cbt/student-profile";
import type { AttemptResultSummary, AttemptState } from "@/lib/cbt/types";

import AttemptResultClient from "./AttemptResultClient";
import ExamRunnerClient from "./ExamRunnerClient";

interface AttemptHydratorClientProps {
  attemptId: string;
  view: "runner" | "result";
}

export default function AttemptHydratorClient({ attemptId, view }: AttemptHydratorClientProps) {
  const router = useRouter();
  const [attempt, setAttempt] = useState<AttemptState | null>(null);
  const [result, setResult] = useState<AttemptResultSummary | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    const hydrate = async () => {
      const saved = getAttemptRecordById(attemptId);
      if (!saved?.attemptToken) {
        if (!cancelled) setError("Attempt record not found on this browser.");
        return;
      }

      if (view === "runner" && saved.submittedAt !== null) {
        router.replace(`/cbt/attempt/${attemptId}/result`);
        return;
      }

      try {
        const endpoint =
          view === "result"
            ? `/api/cbt/attempts/${attemptId}/submit`
            : `/api/cbt/attempts/${attemptId}`;
        const res = await fetch(endpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            attemptToken: saved.attemptToken,
            answers: saved.answers ?? {},
            flagged: saved.flagged ?? [],
          }),
        });

        const data = (await res.json()) as {
          attempt?: AttemptState;
          result?: AttemptResultSummary;
          error?: string;
        };

        if (!res.ok) {
          throw new Error(data.error || "Unable to load attempt.");
        }

        if (cancelled) return;
        if (view === "result" && data.result) {
          setResult(data.result);
        } else if (view === "runner" && data.attempt) {
          if (data.attempt.submittedAt !== null) {
            router.replace(`/cbt/attempt/${attemptId}/result`);
            return;
          }
          setAttempt(data.attempt);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Unable to load attempt.");
        }
      }
    };

    void hydrate();
    return () => {
      cancelled = true;
    };
  }, [attemptId, router, view]);

  if (error) {
    return (
      <main className="min-h-screen bg-base-100 pt-28 pb-20">
        <div className="container mx-auto max-w-xl px-4 text-center space-y-4">
          <h1 className="text-2xl font-bold text-base-content">Attempt Not Found</h1>
          <p className="text-sm text-base-content/70">{error}</p>
          <div className="flex justify-center gap-3">
            <Link href="/cbt" className="btn btn-primary rounded-full px-6">
              Browse Courses
            </Link>
            <Link href="/cbt/records" className="btn btn-outline rounded-full px-6">
              My Records
            </Link>
          </div>
        </div>
      </main>
    );
  }

  if (view === "result" && result) {
    return <AttemptResultClient result={result} />;
  }

  if (view === "runner" && attempt) {
    return <ExamRunnerClient initialAttempt={attempt} />;
  }

  return (
    <main className="min-h-screen bg-base-100 pt-28 pb-20">
      <div className="container mx-auto max-w-xl px-4 text-center text-sm text-base-content/65">
        Loading your CBT session...
      </div>
    </main>
  );
}
