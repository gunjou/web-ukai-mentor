import { CaretDownIcon } from "@phosphor-icons/react";

import { cn } from "../../utils/cn";

// Filter pil untuk banyak pilihan. value "" = tidak memfilter.
export default function FilterSelect({ label, allLabel, options, value, onChange }) {
  return (
    <div className="relative inline-flex max-w-full">
      <select
        aria-label={label}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className={cn(
          "h-10 max-w-full cursor-pointer appearance-none truncate rounded-full border pl-4 pr-10 text-sm text-fg",
          value
            ? "border-accent bg-accent-50 font-bold"
            : "border-line bg-card font-medium hover:bg-surface"
        )}
      >
        <option value="">{allLabel}</option>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <CaretDownIcon
        size={16}
        aria-hidden="true"
        className="pointer-events-none absolute right-3.5 top-3 text-fg-subtle"
      />
    </div>
  );
}
