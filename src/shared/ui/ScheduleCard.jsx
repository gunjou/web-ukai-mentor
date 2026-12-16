import { useState } from "react";

import { cn } from "../../utils/cn";
import { formatDate } from "../lib/week";
import Badge from "./Badge";

const MAX_CLASSES = 6;

// date: "YYYY-MM-DD". children = aksi kartu (mis. tombol check-in).
export default function ScheduleCard({
  date,
  start,
  end,
  type,
  mentor,
  classes,
  selected = false,
  children,
}) {
  const [expanded, setExpanded] = useState(false);
  const day = new Date(date);
  const visible = expanded ? classes : classes.slice(0, MAX_CLASSES);
  const hidden = classes.length - visible.length;

  return (
    <article
      className={cn(
        "flex rounded-2xl border",
        selected ? "border-accent bg-accent-50" : "border-line bg-card"
      )}
    >
      <time
        dateTime={date}
        className="flex w-[76px] shrink-0 flex-col items-center justify-center border-r border-dashed border-fg-subtle py-4 text-[13px] font-semibold sm:w-24"
      >
        {formatDate(day, { weekday: "short" })}
        <span className="text-[32px] font-extrabold leading-none tabular-nums sm:text-[40px]">
          {formatDate(day, { day: "numeric" })}
        </span>
        {formatDate(day, { month: "short" })}
      </time>

      <div className="min-w-0 flex-1 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xl font-extrabold tabular-nums leading-tight">
            {start}–{end}
          </p>
          <Badge tone={type === "ONLINE" ? "info" : "brand"}>{type}</Badge>
        </div>
        <p className="mt-0.5 text-sm text-fg-muted">{mentor}</p>

        <ul className="mt-3 flex flex-wrap gap-1.5">
          {visible.map((name) => (
            <li
              key={name}
              className="rounded-full border border-line bg-surface px-2.5 py-1 text-xs font-medium"
            >
              {name}
            </li>
          ))}
          {hidden > 0 && (
            <li>
              <button
                type="button"
                onClick={() => setExpanded(true)}
                className="rounded-full px-2.5 py-1 text-xs font-bold underline underline-offset-2"
              >
                +{hidden} lainnya
              </button>
            </li>
          )}
        </ul>

        {children && <div className="mt-4">{children}</div>}
      </div>
    </article>
  );
}
