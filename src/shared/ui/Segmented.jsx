import { useId } from "react";

import { cn } from "../../utils/cn";

const TONES = {
  accent: "peer-checked:border-accent peer-checked:bg-accent-50 peer-checked:text-fg",
  success: "peer-checked:border-current peer-checked:bg-success-50 peer-checked:text-success-text",
  warning: "peer-checked:border-current peer-checked:bg-warning-50 peer-checked:text-warning-text",
  info: "peer-checked:border-current peer-checked:bg-info-50 peer-checked:text-info-text",
  danger: "peer-checked:border-current peer-checked:bg-danger-50 peer-checked:text-danger-text",
};

// Untuk 2–4 pilihan tetap. options: [{ value, label, tone? }]
export default function Segmented({
  label,
  options,
  value,
  onChange,
  disabled,
  className,
}) {
  const name = useId();

  return (
    <div
      role="radiogroup"
      aria-label={label}
      className={cn(
        "inline-flex h-10 rounded-full border border-line bg-card p-[3px]",
        className
      )}
    >
      {options.map((option) => (
        <label key={option.value} className="relative flex flex-1">
          <input
            type="radio"
            name={name}
            value={option.value}
            checked={value === option.value}
            onChange={() => onChange(option.value)}
            disabled={disabled}
            className="peer sr-only"
          />
          <span
            className={cn(
              "flex flex-1 cursor-pointer items-center justify-center whitespace-nowrap rounded-full border border-transparent px-3 text-[13px] font-medium text-fg-muted hover:text-fg peer-checked:font-bold peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-[var(--focus)] peer-disabled:cursor-not-allowed peer-disabled:opacity-60",
              TONES[option.tone || "accent"]
            )}
          >
            {option.label}
          </span>
        </label>
      ))}
    </div>
  );
}
