import { cn } from "../../../utils/cn";

const DAY_MS = 24 * 60 * 60 * 1000;

function format(date, options) {
  return new Intl.DateTimeFormat("id-ID", {
    timeZone: "UTC",
    ...options,
  }).format(date);
}

// Senin–Minggu dari minggu berjalan menurut WIB, apa pun zona waktu perangkat.
function getWeek(now) {
  // en-CA menghasilkan YYYY-MM-DD, dibaca sebagai tengah malam UTC
  const today = new Date(
    new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jakarta" }).format(now)
  );
  const daysSinceMonday = (today.getUTCDay() + 6) % 7;

  return Array.from({ length: 7 }, (_, index) => ({
    date: new Date(today.getTime() + (index - daysSinceMonday) * DAY_MS),
    isToday: index === daysSinceMonday,
  }));
}

export default function WeekStrip({ now = new Date() }) {
  const week = getWeek(now);
  const today = week.find((day) => day.isToday).date;

  return (
    <section aria-label="Minggu ini" className="text-white">
      <p className="mb-3 px-5 text-lg font-bold leading-tight sm:px-10 md:text-2xl lg:mb-4 lg:text-[28px]">
        {format(today, { month: "long", year: "numeric" })}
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
              {format(date, { weekday: "short" })}
            </span>
            <span
              className={cn(
                "block text-xl tabular-nums leading-tight lg:text-[40px]",
                isToday ? "font-extrabold" : "font-medium"
              )}
            >
              {format(date, { day: "numeric" })}
            </span>
          </li>
        ))}
      </ol>
    </section>
  );
}
