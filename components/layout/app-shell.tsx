"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { icon } from "./icons";
import { NavSectionView, SidebarContext, type NavItem } from "./nav-section";

const SITE_NAME = "Wuwa Planner";
const STORAGE_KEY = "sidebar-collapsed";

// Ajoutez ici les prochaines pages (planificateur de tirages...).
const TOOLS: NavItem[] = [
  {
    href: "/progression",
    label: "Progression",
    icon: icon("M4 20V10M10 20V4M16 20v-7M22 20H2"),
  },
  {
    href: "/tirages",
    label: "Tirages",
    icon: icon("M23 6l-9.5 9.5-5-5L1 18M17 6h6v6"),
  },
];

/**
 * Barre latérale fixe (repliable sur ordinateur, tiroir sur mobile) + zone de contenu.
 * `extraNav` reçoit des sections de menu rendues côté serveur (administration),
 * `footer` le bloc utilisateur.
 */
export function AppShell({
  children,
  footer,
  extraNav,
}: {
  children: ReactNode;
  footer?: ReactNode;
  extraNav?: ReactNode;
}) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  // Restaure le choix de l'utilisateur après le premier rendu
  useEffect(() => {
    try {
      setCollapsed(localStorage.getItem(STORAGE_KEY) === "1");
    } catch {
      /* stockage indisponible : on garde la valeur par défaut */
    }
  }, []);

  // Referme le tiroir mobile après une navigation
  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  const toggleCollapsed = () => {
    const next = !collapsed;
    setCollapsed(next);
    try {
      localStorage.setItem(STORAGE_KEY, next ? "1" : "0");
    } catch {
      /* ignoré */
    }
  };

  const hideWhenCollapsed = collapsed ? "md:hidden" : "";

  return (
    <SidebarContext.Provider value={{ collapsed }}>
      <div className="min-h-screen">
        {/* Barre du haut, mobile uniquement */}
        <header className="sticky top-0 z-30 flex h-12 items-center gap-3 border-b border-white/10 bg-[#171717] px-3 text-white md:hidden">
          <button
            type="button"
            aria-label="Ouvrir le menu"
            onClick={() => setMobileOpen(true)}
            className="rounded p-2 text-lg leading-none"
          >
            ☰
          </button>
          <span className="font-semibold">{SITE_NAME}</span>
        </header>

        {mobileOpen && (
          <div
            className="fixed inset-0 z-40 bg-black/60 md:hidden"
            onClick={() => setMobileOpen(false)}
          />
        )}

        <nav
          aria-label="Navigation principale"
          className={`fixed inset-y-0 left-0 z-50 flex w-60 flex-col border-r border-white/[0.07] bg-[#171717] text-white/90 transition-[width,transform] duration-300 ease-[cubic-bezier(0.25,0.8,0.25,1)] md:translate-x-0 ${
            mobileOpen ? "translate-x-0" : "-translate-x-full"
          } ${collapsed ? "md:w-20" : "md:w-60"}`}
        >
          <Link href="/progression" className="flex h-14 items-center gap-3 px-6 text-lg font-bold text-white">
            <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-[rgb(160,0,0)] text-sm">
              W
            </span>
            <span className={hideWhenCollapsed}>{SITE_NAME}</span>
          </Link>

          <div className="flex-1 overflow-y-auto py-2">
            <NavSectionView label="Outils" items={TOOLS} />
            {extraNav}
          </div>

          <div className="border-t border-white/[0.07] p-3">
            <div className={hideWhenCollapsed}>{footer}</div>
            <button
              type="button"
              onClick={toggleCollapsed}
              aria-label={collapsed ? "Déplier le menu" : "Replier le menu"}
              className="mt-2 hidden w-full items-center justify-center rounded-md border border-white/10 py-2 text-sm hover:bg-white/5 md:flex"
            >
              {collapsed ? "»" : "« Replier"}
            </button>
          </div>
        </nav>

        <div className={`transition-[padding] duration-300 ${collapsed ? "md:pl-20" : "md:pl-60"}`}>
          {children}
        </div>
      </div>
    </SidebarContext.Provider>
  );
}