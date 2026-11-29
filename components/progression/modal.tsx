"use client";

import { useEffect, useRef, type ReactNode } from "react";

/**
 * Fenêtre modale basée sur l'élément <dialog> natif : le navigateur gère le fond,
 * la touche Échap et le focus. Elle est affichée dès qu'elle est montée.
 */
export function Modal({
  title,
  onClose,
  children,
  footer,
}: {
  title: string;
  onClose: () => void;
  children: ReactNode;
  footer?: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === ref.current) onClose();
      }}
      className="m-auto w-[min(92vw,640px)] overflow-hidden rounded-xl border border-white/10 bg-[#1a1a1a] p-0 text-white backdrop:bg-black/60"
    >
      <div className="flex max-h-[85vh] flex-col">
        <header className="flex items-center justify-between gap-3 border-b border-white/10 px-4 py-3">
          <h3 className="text-base font-semibold">{title}</h3>
          <button type="button" onClick={onClose} aria-label="Fermer" className="px-2 text-lg">
            ✕
          </button>
        </header>
        <div className="overflow-y-auto p-4">{children}</div>
        {footer && (
          <footer className="flex justify-end gap-2 border-t border-white/10 px-4 py-3">
            {footer}
          </footer>
        )}
      </div>
    </dialog>
  );
}

export function SecondaryButton(props: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return <button type="button" {...props} className="rounded bg-white/10 px-3 py-1.5 text-sm" />;
}

export function PrimaryButton({
  danger,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { danger?: boolean }) {
  return (
    <button
      type="button"
      {...props}
      className={`rounded px-3 py-1.5 text-sm disabled:opacity-50 ${
        danger ? "bg-red-600" : "bg-[#4766ca]"
      }`}
    />
  );
}
