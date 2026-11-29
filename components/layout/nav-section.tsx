"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { createContext, useContext, type ReactNode } from "react";

/** Permet aux sections de menu (y compris rendues côté serveur) de connaître l'état replié. */
export const SidebarContext = createContext({ collapsed: false });

export interface NavItem {
  href: string;
  label: string;
  icon: ReactNode;
}

export function NavSectionView({ label, items }: { label: string; items: NavItem[] }) {
  const { collapsed } = useContext(SidebarContext);
  const pathname = usePathname();
  const hideWhenCollapsed = collapsed ? "md:hidden" : "";

  return (
    <div className="mb-2 border-t border-white/[0.07] pt-3">
      <div
        className={`px-7 pb-2 text-[11px] font-bold uppercase tracking-widest text-white/40 ${
          collapsed ? "md:invisible md:h-2 md:pb-0" : ""
        }`}
      >
        {label}
      </div>
      {items.map((item) => {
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
  );
}
