import { Suspense, type ReactNode } from "react";
import { AdminNav } from "@/components/layout/admin-nav";
import { AppShell } from "@/components/layout/app-shell";
import { UserMenu } from "@/components/layout/user-menu";

/** Toutes les pages connectées partagent la barre latérale. La page de connexion en est exclue. */
export default function AppLayout({ children }: { children: ReactNode }) {
  return (
    <AppShell
      extraNav={
        <Suspense fallback={null}>
          <AdminNav />
        </Suspense>
      }
      footer={
        <Suspense fallback={null}>
          <UserMenu />
        </Suspense>
      }
    >
      {children}
    </AppShell>
  );
}