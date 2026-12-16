import { useEffect, useRef, useState } from "react";

import { cn } from "../../utils/cn";
import { BRAND_BUTTON } from "./brandButton";

/*
 * Panel yang menempel pada tombol di bingkai brand (notifikasi, akun).
 * children: (close) => isi panel.
 */
export default function Popover({
  label,
  trigger,
  triggerClassName = BRAND_BUTTON,
  panelClassName,
  onOpen,
  children,
}) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef(null);
  const triggerRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;

    function handlePointerDown(event) {
      if (!rootRef.current.contains(event.target)) setOpen(false);
    }

    function handleKeyDown(event) {
      if (event.key !== "Escape") return;
      setOpen(false);
      triggerRef.current.focus();
    }

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  return (
    <div ref={rootRef} className="relative">
      <button
        ref={triggerRef}
        type="button"
        aria-label={label}
        title={label}
        aria-expanded={open}
        onClick={() => {
          if (!open) onOpen?.();
          setOpen(!open);
        }}
        className={triggerClassName}
      >
        {trigger}
      </button>
      {open && (
        <div
          className={cn(
            "fixed right-4 top-16 z-[80] max-w-[calc(100vw-2rem)] overflow-hidden rounded-2xl border border-line bg-card text-fg shadow-lg xl:absolute xl:right-0 xl:top-full xl:mt-2",
            panelClassName
          )}
        >
          {children(() => setOpen(false))}
        </div>
      )}
    </div>
  );
}
