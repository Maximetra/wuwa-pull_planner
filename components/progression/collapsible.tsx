import type { ReactNode } from "react";

/** Zone dépliable avec animation de hauteur (0 → auto). */
export function Collapsible({
  open,
  className = "",
  children,
}: {
  open: boolean;
  /** Classes du contenu (mettez-y le padding, pas sur le conteneur). */
  className?: string;
  children: ReactNode;
}) {
  return (
    <div
      inert={!open}
      className={`grid transition-[grid-template-rows] duration-100 ease-out motion-reduce:transition-none ${
        open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
      }`}
    >
      <div className="min-h-0 overflow-hidden">
        <div className={className}>{children}</div>
      </div>
    </div>
  );
}