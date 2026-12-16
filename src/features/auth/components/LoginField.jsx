import { useId } from "react";

// Satu baris isian; beberapa baris ditumpuk dalam satu bingkai di LoginForm.
export default function LoginField({ label, trailing, ...props }) {
  const id = useId();

  return (
    <div className="group flex items-center gap-3 px-4 focus-within:bg-accent-50">
      <div className="min-w-0 flex-1">
        <label
          htmlFor={id}
          className="block cursor-text pt-3 text-[13px] font-semibold text-fg-subtle group-focus-within:text-accent-dark"
        >
          {label}
        </label>
        {/* Fokus ditandai oleh baris & bingkai. 16px: di bawah itu iOS memperbesar layar */}
        <input
          id={id}
          className="block w-full bg-transparent pb-3 pt-0.5 text-base font-medium text-fg !outline-none placeholder:font-normal placeholder:text-fg-subtle disabled:opacity-60"
          {...props}
        />
      </div>
      {trailing}
    </div>
  );
}
