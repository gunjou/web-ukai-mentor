import { useEffect, useId, useRef } from "react";

import { cn } from "../../utils/cn";

const SIZES = {
  sm: "max-w-[420px]",
  md: "max-w-[520px]",
  lg: "max-w-[720px]",
  xl: "max-w-[960px]",
};

// <dialog> bawaan browser: fokus terkunci di dalam dan selalu di lapisan teratas.
export default function Modal({
  open,
  onClose,
  busy = false,
  size = "md",
  icon: Icon,
  eyebrow,
  title,
  description,
  footer,
  children,
}) {
  const ref = useRef(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = ref.current;

    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  function requestClose() {
    if (!busy) onClose();
  }

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onKeyDown={(event) => {
        if (event.key !== "Escape") return;
        event.preventDefault();
        event.stopPropagation();
        requestClose();
      }}
      onCancel={(event) => {
        // Isian file juga memicu cancel yang naik ke sini
        if (event.target !== event.currentTarget) return;
        event.preventDefault();
        requestClose();
      }}
      onClose={(event) => {
        // React menaikkan close dari modal di dalam modal ini
        if (event.target !== event.currentTarget) return;
        // Esc kedua menutup paksa tanpa lewat onCancel; samakan lagi dengan state
        if (!open) return;
        if (busy) ref.current.showModal();
        else onClose();
      }}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) requestClose();
      }}
      // !m-auto: tanpa !, margin dari space-y di halaman menggesernya ke atas layar
      className={cn(
        "!m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] overflow-hidden rounded-2xl bg-card p-0 text-left text-fg shadow-lg backdrop:bg-black/50 open:flex",
        SIZES[size]
      )}
    >
      {open && (
        <div className="flex min-h-0 w-full flex-col">
          <header className="flex items-start gap-4 px-5 pt-5 sm:px-6 sm:pt-6">
            {Icon && (
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-accent-50 text-accent-dark">
                <Icon size={26} weight="duotone" aria-hidden="true" />
              </span>
            )}
            <div className="min-w-0">
              {eyebrow && (
                <p className="text-[11px] font-bold uppercase tracking-[.14em] text-fg-subtle">
                  {eyebrow}
                </p>
              )}
              <h2 id={titleId} className="text-xl font-extrabold leading-tight">
                {title}
              </h2>
              {description && (
                <p className="mt-1 text-sm text-fg-muted">{description}</p>
              )}
            </div>
          </header>
          {children && (
            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pt-5 sm:px-6">
              {children}
            </div>
          )}
          <footer className="flex flex-wrap justify-end gap-2 p-5 sm:px-6">{footer}</footer>
        </div>
      )}
    </dialog>
  );
}
