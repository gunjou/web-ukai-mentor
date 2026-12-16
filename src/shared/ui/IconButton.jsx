import { cn } from "../../utils/cn";

// sm: aksi baris tabel. md: sejajar kontrol toolbar.
export default function IconButton({
  label,
  icon: Icon,
  size = "sm",
  danger = false,
  ...props
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={cn(
        "inline-grid shrink-0 place-items-center border border-line bg-card text-fg-muted disabled:opacity-60",
        size === "md" ? "h-10 w-10 rounded-full" : "h-8 w-8 rounded-lg",
        danger
          ? "hover:bg-danger-50 hover:text-danger-text"
          : "hover:bg-surface hover:text-fg"
      )}
      {...props}
    >
      <Icon size={16} aria-hidden="true" />
    </button>
  );
}
