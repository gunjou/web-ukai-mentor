import { useId } from "react";

import { cn } from "../../utils/cn";
import Dropdown from "./Dropdown";

/*
 * as: "input" (default), "textarea", atau "select".
 * select memakai Dropdown: isi `options`, dan onChange menerima nilainya langsung.
 */
export default function Field({
  label,
  hint,
  error,
  as = "input",
  required,
  ...props
}) {
  const id = useId();
  const note = error || hint;
  const isSelect = as === "select";
  const Control = isSelect ? Dropdown : as;

  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-[13px] font-semibold">
        {label}
        {required && <span className="text-danger-text"> *</span>}
      </label>
      {/* 16px di HP: di bawah itu iOS memperbesar layar */}
      <Control
        id={id}
        {...(isSelect ? { "aria-required": required } : { required })}
        aria-invalid={error ? true : undefined}
        aria-describedby={note ? `${id}-note` : undefined}
        className={cn(
          "w-full rounded-[10px] border bg-card px-3 text-base text-fg sm:text-sm",
          !isSelect &&
            "block placeholder:text-fg-subtle disabled:bg-surface disabled:text-fg-subtle",
          as === "textarea" ? "min-h-24 py-2.5" : "h-10",
          error ? "border-danger-text" : "border-line"
        )}
        {...props}
      />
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
