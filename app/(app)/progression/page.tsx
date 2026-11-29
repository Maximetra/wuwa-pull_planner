import { Suspense } from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { ProgressionView } from "@/components/progression/progression-view";
import { auth } from "@/lib/auth";
import { getProgression } from "@/lib/progression/data";

async function ProgressionContent() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/login");

  const data = await getProgression(session.user.id);
  return <ProgressionView data={data} />;
}

export default function ProgressionPage() {
  return (
    <Suspense fallback={<p className="p-6 text-white/70">Chargement…</p>}>
      <ProgressionContent />
    </Suspense>
  );
}
