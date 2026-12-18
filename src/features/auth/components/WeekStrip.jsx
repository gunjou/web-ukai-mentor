import { formatDate, getWeek } from "../../../shared/lib/week";
import { cn } from "../../../shared/lib/cn";

export default function WeekStrip({ now = new Date() }) {
  const week = getWeek(now);
  const today = week.find((day) => day.isToday).date;

  return (
    <section aria-label="Minggu ini" className="text-white">
      <p className="mb-3 px-5 text-lg font-bold leading-tight sm:px-10 md:text-2xl lg:mb-4 lg:text-[28px]">
        {formatDate(today, { month: "long", year: "numeric" })}
      </p>
      <ol className="grid grid-cols-7 divide-x divide-white/20 border-y border-white/20 lg:h-[44vh] lg:border-b-0">
        {week.map(({ date, isToday }) => (
          <li
            key={date.getTime()}
            aria-current={isToday ? "date" : undefined}
            className={cn(
              "py-3 text-center lg:px-4 lg:py-5 lg:text-left",
              isToday && "bg-accent text-ink"
            )}
          >
            <span className="block text-[13px] font-semibold">
              {formatDate(date, { weekday: "short" })}
            </span>
            <span
              className={cn(
                "block text-xl tabular-nums leading-tight lg:text-[40px]",
                isToday ? "font-extrabold" : "font-medium"
              )}
            >
              {formatDate(date, { day: "numeric" })}
            </span>
          </li>
        ))}
      </ol>
    </section>
  );
}
