import { useState } from "react";

import { cn } from "../../utils/cn";

const MAX_CLASSES = 6;

// classes: nama kelas. Lebih dari 6 diringkas, bisa dibuka dan ditutup lagi.
export default function ClassChips({ classes, className = "mt-3" }) {
  const [expanded, setExpanded] = useState(false);
  const visible = expanded ? classes : classes.slice(0, MAX_CLASSES);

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
      {classes.length > MAX_CLASSES && (
        <li>
          <button
            type="button"
            aria-expanded={expanded}
            onClick={() => setExpanded(!expanded)}
            className="rounded-full px-2.5 py-1 text-xs font-bold underline underline-offset-2"
          >
            {expanded
              ? "Ringkas"
              : `+${classes.length - MAX_CLASSES} lainnya`}
          </button>
        </li>
      )}
    </ul>
  );
}
