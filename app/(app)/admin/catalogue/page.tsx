import { Suspense } from "react";
import { CatalogAdmin } from "@/components/admin/catalog-admin";
import { getCatalogRows } from "@/lib/admin/data";
import { requireAdminPage } from "@/lib/admin/require-admin";

async function Content() {
  await requireAdminPage();
  const rows = await getCatalogRows();
  return <CatalogAdmin rows={rows} />;
}

export default function CatalogPage() {
  return (
    <Suspense fallback={<p className="p-6 text-white/70">Chargement…</p>}>
      <Content />
    </Suspense>
  );
}
