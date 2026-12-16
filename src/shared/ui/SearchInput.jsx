import { MagnifyingGlassIcon } from "@phosphor-icons/react";

import { cn } from "../../utils/cn";

export default function SearchInput({ label, className, ...props }) {
  return (
    <div className={cn("relative w-full sm:w-64", className)}>
      <MagnifyingGlassIcon
        size={16}
        aria-hidden="true"
        className="pointer-events-none absolute left-3.5 top-3 text-fg-subtle"
      />
      <input
        type="search"
        aria-label={label}
        placeholder={label}
        className="h-10 w-full rounded-full border border-line bg-card pl-10 pr-4 text-base text-fg placeholder:text-fg-subtle sm:text-sm"
        {...props}
      />
    </div>
  );
}
