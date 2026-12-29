import { useEffect, useId, useRef } from "react";

import { cn } from "../lib/cn";
import { ReactComponent as Logo } from "../../assets/logo-syndrome.svg";

const SIZES = {
  sm: "max-w-[420px]",
  md: "max-w-[520px]",
  lg: "max-w-[720px]",
  xl: "max-w-[960px]",
};

// media: pengganti kotak ikon, mis. <Avatar>.
// aside: kepala jadi panel brand (di samping mulai 640px) berisi ikon, judul, lalu isi aside.
// <dialog> bawaan browser: fokus terkunci di dalam dan selalu di lapisan teratas.
export default function Modal({
  open,
  onClose,
  busy = false,
  size = "md",
  icon: Icon,
  media,
  aside,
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
        <div className={cn("flex min-h-0 w-full flex-col", aside && "sm:flex-row")}>
          {aside ? (
            <header className="relative flex shrink-0 items-start gap-4 overflow-hidden bg-brand p-5 text-white sm:w-60 sm:flex-col sm:p-6">
              <Logo
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-10 -right-16 h-52 w-52 opacity-[.07]"
              />
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-white/10 text-accent">
                <Icon size={26} weight="duotone" aria-hidden="true" />
              </span>
              <div className="relative flex min-w-0 flex-col sm:w-full sm:flex-1">
                <h2 id={titleId} className="text-xl font-extrabold leading-tight">
                  {title}
                </h2>
                <div className="mt-1 sm:mt-auto sm:pt-8">{aside}</div>
              </div>
            </header>
          ) : (
            <header className="flex items-start gap-4 px-5 pt-5 sm:px-6 sm:pt-6">
              {media}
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
                  <div className="mt-1 text-sm text-fg-muted">{description}</div>
                )}
              </div>
            </header>
          )}
          <div className={aside ? "flex min-h-0 min-w-0 flex-1 flex-col" : "contents"}>
            {children && (
              <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 sm:px-6">
                {/* Jarak atas di dalam: padding di area gulir menyisakan celah di atas isi sticky */}
                <div className="pt-5">{children}</div>
              </div>
            )}
            <footer className="flex flex-wrap justify-end gap-2 p-5 sm:px-6">{footer}</footer>
          </div>
        </div>
      )}
    </dialog>
  );
}
