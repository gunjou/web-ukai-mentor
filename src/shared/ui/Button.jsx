import { cn } from "../../utils/cn";
import Spinner from "./Spinner";

const VARIANTS = {
  primary: "bg-accent text-ink hover:bg-accent-hover",
  secondary: "border border-line bg-card text-fg hover:bg-surface",
  ghost: "text-fg-muted hover:bg-surface hover:text-fg",
  danger: "bg-danger text-white hover:brightness-90 dark:text-ink",
};

const SIZES = {
  sm: "h-8 gap-1.5 px-3 text-[13px]",
  md: "h-10 gap-2 px-4 text-sm",
};

// primary: satu per area. danger: hanya di dialog konfirmasi.
export default function Button({
  variant = "primary",
  size = "md",
  icon: Icon,
  loading = false,
  disabled,
  className,
  children,
  ...props
}) {
  return (
    <button
      type="button"
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={cn(
        "inline-flex shrink-0 items-center justify-center whitespace-nowrap rounded-full font-semibold disabled:opacity-60",
        VARIANTS[variant],
        SIZES[size],
        className
      )}
      {...props}
    >
      {loading ? <Spinner /> : Icon && <Icon size={16} aria-hidden="true" />}
      {children}
    </button>
  );
}
