import { cn } from "../../utils/cn";
import Dropdown from "./Dropdown";

// Filter pil untuk banyak pilihan. value "" = tidak memfilter.
export default function FilterSelect({ label, allLabel, options, value, onChange }) {
  return (
    <Dropdown
      aria-label={label}
      options={[{ value: "", label: allLabel }, ...options]}
      value={value}
      onChange={onChange}
      className={cn(
        "min-w-40 max-w-full rounded-full pl-4 pr-3.5 text-sm",
        value
          ? "border-accent bg-accent-50 font-bold"
          : "border-line bg-card font-medium hover:bg-surface"
      )}
    />
  );
}
