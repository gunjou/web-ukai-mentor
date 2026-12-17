import { useState } from "react";

import { cn } from "../../utils/cn";

// classes: nama kelas. Lebih dari max diringkas, bisa dibuka dan ditutup lagi.
export default function ClassChips({ classes, max = 6, className = "mt-3" }) {
  const [expanded, setExpanded] = useState(false);
  const visible = expanded ? classes : classes.slice(0, max);

  return (
    <ul className={cn("flex flex-wrap gap-1.5", className)}>
      {visible.map((name, index) => (
        <li
          key={`${index}-${name}`}
          className="rounded-full border border-line bg-surface px-2.5 py-1 text-xs font-medium"
        >
          {name}
        </li>
      ))}
      {classes.length > max && (
        <li>
          <button
            type="button"
            aria-expanded={expanded}
            onClick={() => setExpanded(!expanded)}
            className="rounded-full px-2.5 py-1 text-xs font-bold underline underline-offset-2"
          >
            {expanded
              ? "Ringkas"
              : `+${classes.length - max} lainnya`}
          </button>
        </li>
      )}
    </ul>
  );
}
