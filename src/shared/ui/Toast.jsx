import { useEffect, useRef } from "react";
import {
  CheckCircleIcon,
  InfoIcon,
  WarningCircleIcon,
  WarningIcon,
  XIcon,
} from "@phosphor-icons/react";

import { cn } from "../lib/cn";

const TYPES = {
  success: { icon: CheckCircleIcon, color: "text-success-text" },
  error: { icon: WarningCircleIcon, color: "text-danger-text" },
  warning: { icon: WarningIcon, color: "text-warning-text" },
  info: { icon: InfoIcon, color: "text-info-text" },
};

export default function Toast({ open, type = "success", title, message, onClose }) {
  const ref = useRef(null);

  // Lapisan teratas browser: tanpa ini toast tertutup modal yang sedang terbuka.
  // Dibuka ulang tiap toast baru supaya selalu di atas modal yang dibuka belakangan.
  useEffect(() => {
    if (!open) return;
    ref.current.hidePopover?.();
    ref.current.showPopover?.();
  }, [open, type, title, message]);

  if (!open) return null;

  const { icon: Icon, color } = TYPES[type];

  // top-20: di bawah tombol header, supaya menu dan akun tetap bisa ditekan
  return (
    <div
      ref={ref}
      popover="manual"
      role={type === "error" ? "alert" : "status"}
      className="theme-ukai fixed bottom-auto left-auto right-4 top-20 m-0 z-[10000] flex w-[calc(100%-2rem)] max-w-sm animate-[toast-in_200ms_ease-out] items-start gap-3 rounded-2xl border border-line bg-card p-4 text-sm text-fg shadow-lg"
    >
      <Icon
        size={22}
        weight="fill"
        aria-hidden="true"
        className={cn("shrink-0", color)}
      />
      <div className="min-w-0 flex-1">
        {title && <p className="font-bold">{title}</p>}
        {message && <p className="text-fg-muted">{message}</p>}
      </div>
      <button
        type="button"
        onClick={onClose}
        aria-label="Tutup notifikasi"
        className="-m-1.5 grid h-8 w-8 shrink-0 place-items-center rounded-lg text-fg-subtle hover:bg-surface hover:text-fg"
      >
        <XIcon size={16} aria-hidden="true" />
      </button>
    </div>
  );
}
