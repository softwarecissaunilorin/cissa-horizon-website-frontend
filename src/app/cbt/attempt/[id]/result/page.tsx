import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import AttemptHydratorClient from "@/app/cbt/_components/AttemptHydratorClient";
import AttemptResultClient from "@/app/cbt/_components/AttemptResultClient";
import {
  ACTIVE_ATTEMPT_COOKIE,
  gradeStatelessAttempt,
  verifyAttemptToken,
} from "@/lib/cbt/attempt-token";

export const dynamic = "force-dynamic";

export default async function AttemptResultPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const cookieStore = await cookies();
  const rawToken = cookieStore.get(ACTIVE_ATTEMPT_COOKIE)?.value;
  const payload = verifyAttemptToken(rawToken);

  if (payload && payload.id === id) {
    if (payload.submittedAt == null) {
      redirect(`/cbt/attempt/${id}`);
    }
    const { result } = gradeStatelessAttempt(
      payload,
      payload.answers ?? {},
      payload.flagged ?? [],
    );
    return <AttemptResultClient result={result} />;
  }

  return <AttemptHydratorClient attemptId={id} view="result" />;
}
