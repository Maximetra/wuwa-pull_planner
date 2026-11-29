"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";

const SITE_NAME = "Wuwa Planner";
const STORAGE_KEY = "sidebar-collapsed";

function icon(path: string) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="size-5 shrink-0"
      aria-hidden="true"
    >
      <path d={path} />
    </svg>
  );
}

interface NavItem {
  href: string;
  label: string;
  icon: ReactNode;
}

interface NavSection {
  label: string;
  items: NavItem[];
}

// Ajoutez ici les prochaines pages (planificateur de tirages, administration...).
const NAV_SECTIONS: NavSection[] = [
  {
    label: "Outils",
    items: [
      {
        href: "/progression",
        label: "Progression",
        icon: icon("M4 20V10M10 20V4M16 20v-7M22 20H2"),
      },
    ],
  },
];

/**
 * Barre latérale fixe (repliable sur ordinateur, tiroir sur mobile) + zone de contenu.
 * `footer` reçoit le bloc utilisateur, rendu côté serveur.
 */
export function AppShell({ children, footer }: { children: ReactNode; footer?: ReactNode }) {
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
          {NAV_SECTIONS.map((section) => (
            <div key={section.label} className="mb-2 border-t border-white/[0.07] pt-3">
              <div
                className={`px-7 pb-2 text-[11px] font-bold uppercase tracking-widest text-white/40 ${
                  collapsed ? "md:invisible md:h-2 md:pb-0" : ""
                }`}
              >
                {section.label}
              </div>
              {section.items.map((item) => {
                const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    title={item.label}
                    aria-current={active ? "page" : undefined}
                    className={`flex h-[42px] items-center gap-3.5 border-y border-transparent px-7 text-[15px] transition-colors hover:bg-white/5 ${
                      active ? "font-semibold text-white" : ""
                    }`}
                    style={
                      active
                        ? {
                            background: "rgb(160 0 0)",
                            clipPath: "polygon(0 0, 100% 0, 95% 100%, 0 100%)",
                            borderColor: "rgba(255,255,255,0.1)",
                          }
                        : undefined
                    }
                  >
                    {item.icon}
                    <span className={hideWhenCollapsed}>{item.label}</span>
                  </Link>
                );
              })}
            </div>
          ))}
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
  );
}