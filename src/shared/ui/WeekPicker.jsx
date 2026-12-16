import { useState } from "react";
import { CaretLeftIcon, CaretRightIcon } from "@phosphor-icons/react";

import { cn } from "../../utils/cn";
import { formatDate, getWeek } from "../lib/week";
import { BRAND_BUTTON } from "./brandButton";

/*
 * Kalender minggu dari Login, versi bisa dipilih; diletakkan di atas bidang brand.
 * value: "YYYY-MM-DD". counts: { "YYYY-MM-DD": jumlah jadwal }.
 */
export default function WeekPicker({
  value,
  onChange,
  counts = {},
  now = new Date(),
}) {
  const [offset, setOffset] = useState(0);
  const week = getWeek(now, offset);

  return (
    <section aria-label="Pilih hari" className="text-white">
      <div className="mb-3 flex items-center justify-between px-5">
        <p aria-live="polite" className="text-lg font-bold md:text-2xl">
          {formatDate(week[0].date, { month: "long", year: "numeric" })}
        </p>
        <div className="flex gap-2">
          <button
            type="button"
            aria-label="Minggu sebelumnya"
            onClick={() => setOffset(offset - 1)}
            className={BRAND_BUTTON}
          >
            <CaretLeftIcon size={18} aria-hidden="true" />
          </button>
          <button
            type="button"
            aria-label="Minggu berikutnya"
            onClick={() => setOffset(offset + 1)}
            className={BRAND_BUTTON}
          >
            <CaretRightIcon size={18} aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-7 divide-x divide-white/20 border-y border-white/20">
        {week.map(({ date, key, isToday }) => {
          const selected = key === value;

          return (
            <button
              key={key}
              type="button"
              aria-pressed={selected}
              aria-current={isToday ? "date" : undefined}
              onClick={() => onChange(key)}
              className={cn(
                "py-3 text-center focus-visible:!outline-offset-[-4px] md:px-4 md:text-left",
                selected ? "bg-accent text-ink" : "hover:bg-white/10"
              )}
            >
              <span className="block text-[13px] font-semibold">
                {formatDate(date, { weekday: "short" })}
              </span>
              <span
                className={cn(
                  "inline-block border-b-[3px] text-xl tabular-nums leading-tight md:text-[32px]",
                  selected || isToday ? "font-extrabold" : "font-medium",
                  isToday && !selected ? "border-accent" : "border-transparent"
                )}
              >
                {formatDate(date, { day: "numeric" })}
              </span>
              <span className="mt-1 block text-[11px] md:text-[13px]">
                {counts[key] ? `${counts[key]} sesi` : "-"}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
