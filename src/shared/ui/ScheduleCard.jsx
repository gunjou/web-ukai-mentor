import { cn } from "../../utils/cn";
import { formatDate } from "../lib/week";
import Badge from "./Badge";
import ClassChips from "./ClassChips";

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
  const day = new Date(date);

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

        <ClassChips classes={classes} />

        {children && <div className="mt-4">{children}</div>}
      </div>
    </article>
  );
}
