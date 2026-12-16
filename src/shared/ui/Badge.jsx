import { cn } from "../../utils/cn";

const TONES = {
  neutral: "bg-surface text-fg-muted",
  brand: "bg-brand-50 text-brand-text",
  success: "bg-success-50 text-success-text",
  info: "bg-info-50 text-info-text",
  warning: "bg-warning-50 text-warning-text",
  danger: "bg-danger-50 text-danger-text",
};

export default function Badge({ tone = "neutral", children }) {
  return (
    <span
      className={cn(
        "inline-flex h-6 items-center whitespace-nowrap rounded-full border border-current px-2.5 text-xs font-bold",
        TONES[tone]
      )}
    >
      {children}
    </span>
  );
}
