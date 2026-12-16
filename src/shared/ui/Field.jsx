import { useId } from "react";
import { CaretDownIcon } from "@phosphor-icons/react";

import { cn } from "../../utils/cn";

// as: "input" (default), "select", atau "textarea".
export default function Field({
  label,
  hint,
  error,
  as: Control = "input",
  ...props
}) {
  const id = useId();
  const note = error || hint;

  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-[13px] font-semibold">
        {label}
        {props.required && <span className="text-danger-text"> *</span>}
      </label>
      {/* 16px di HP: di bawah itu iOS memperbesar layar */}
      <div className="relative">
        <Control
          id={id}
          aria-invalid={error ? true : undefined}
          aria-describedby={note ? `${id}-note` : undefined}
          className={cn(
            "block w-full rounded-[10px] border bg-card px-3 text-base text-fg placeholder:text-fg-subtle disabled:bg-surface disabled:text-fg-subtle sm:text-sm",
            Control === "textarea" ? "min-h-24 py-2.5" : "h-10",
            Control === "select" && "appearance-none pr-10",
            error ? "border-danger-text" : "border-line"
          )}
          {...props}
        />
        {Control === "select" && (
          <CaretDownIcon
            size={16}
            aria-hidden="true"
            className="pointer-events-none absolute right-3 top-3 text-fg-subtle"
          />
        )}
      </div>
      {note && (
        <p
          id={`${id}-note`}
          className={cn(
            "mt-1.5 text-[13px]",
            error ? "text-danger-text" : "text-fg-subtle"
          )}
        >
          {note}
        </p>
      )}
    </div>
  );
}
