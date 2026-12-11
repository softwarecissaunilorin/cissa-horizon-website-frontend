import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import AttemptHydratorClient from "@/app/cbt/_components/AttemptHydratorClient";
import ExamRunnerClient from "@/app/cbt/_components/ExamRunnerClient";
import {
  ACTIVE_ATTEMPT_COOKIE,
  hydrateAttemptFromPayload,
  verifyAttemptToken,
} from "@/lib/cbt/attempt-token";

export const dynamic = "force-dynamic";

export default async function AttemptPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const cookieStore = await cookies();
  const rawToken = cookieStore.get(ACTIVE_ATTEMPT_COOKIE)?.value;
  const payload = verifyAttemptToken(rawToken);

  if (payload && payload.id === id) {
    if (payload.submittedAt != null) {
      redirect(`/cbt/attempt/${id}/result`);
    }
    return <ExamRunnerClient initialAttempt={hydrateAttemptFromPayload(payload, rawToken)} />;
  }

  return <AttemptHydratorClient attemptId={id} view="runner" />;
}
