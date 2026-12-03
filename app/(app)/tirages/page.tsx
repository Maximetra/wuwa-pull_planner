import { Suspense } from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { PlannerView } from "@/components/pulls/planner-view";
import { auth } from "@/lib/auth";
import { getPlannerData } from "@/lib/pulls/data";

async function PlannerContent() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/login");

  const data = await getPlannerData(session.user.id, new Date());
  return <PlannerView data={data} />;
}

export default function PlannerPage() {
  return (
    <Suspense fallback={<p className="p-6 text-white/70">Chargement…</p>}>
      <PlannerContent />
    </Suspense>
  );
}
