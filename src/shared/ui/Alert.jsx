import { cn } from "../../utils/cn";

const TONES = {
  danger: "border-danger-text bg-danger-50 text-danger-text",
  warning: "border-warning-text bg-warning-50 text-warning-text",
  info: "border-info-text bg-info-50 text-info-text",
  success: "border-success-text bg-success-50 text-success-text",
};

// action: mis. tombol "Coba Lagi" saat data gagal dimuat.
export default function Alert({ tone = "danger", action, children }) {
  return (
    <div
      role={tone === "danger" ? "alert" : "status"}
      className={cn(
        "flex flex-wrap items-center justify-between gap-x-4 gap-y-2 rounded-[10px] border px-3 py-2.5 text-[13px]",
        TONES[tone]
      )}
    >
      <div>{children}</div>
      {action}
    </div>
  );
}
