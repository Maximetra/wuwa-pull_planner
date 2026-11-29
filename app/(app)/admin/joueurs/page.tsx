import { Suspense } from "react";
import { PlayersAdmin } from "@/components/admin/players-admin";
import { getPlayers } from "@/lib/admin/data";
import { requireAdminPage } from "@/lib/admin/require-admin";

async function Content() {
  const session = await requireAdminPage();
  const players = await getPlayers();
  return <PlayersAdmin players={players} currentUserId={session.user.id} />;
}

export default function PlayersPage() {
  return (
    <Suspense fallback={<p className="p-6 text-white/70">Chargement…</p>}>
      <Content />
    </Suspense>
  );
}
