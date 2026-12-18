import { CaretLeftIcon, CaretRightIcon, CheckIcon, XIcon } from "@phosphor-icons/react";

import { formatClock } from "../../../shared/lib/session";
import { formatDate } from "../../../shared/lib/week";
import Button from "../../../shared/ui/Button";
import IconButton from "../../../shared/ui/IconButton";
import { cn } from "../../../shared/lib/cn";
import { getMonthDays, getState, shiftMonth } from "../utils/schedule";

const WEEKDAYS = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"];
const MAX_VISIBLE = 2;

const STATE_STYLES = {
  done: { icon: CheckIcon, text: "text-fg-muted" },
  missed: { icon: XIcon, text: "text-warning-text" },
  past: { text: "text-fg-muted" },
};

// Tanda untuk satu tanggal hanya bila semua sesinya berstatus sama
function getDayState(sessions) {
  const states = sessions.map((session) => getState(session));
  return states.every((state) => state === states[0]) ? states[0] : "upcoming";
}

const DAY_LABELS = {
  done: ", sudah terlaksana",
  missed: ", tidak terlaksana",
  past: ", sudah lewat",
};

/*
 * Satu gaya dengan kalender minggu di Login: angka besar, hari ini bergaris bawah,
 * tanggal terpilih kuning. Minggu merah seperti kalender dinding.
 * children = filter di bawah nama bulan.
 */
export default function MonthCalendar({
  month,
  today,
  selected,
  sessionsByDate,
  onMonthChange,
  onSelect,
  children,
}) {
  const { offset, days } = getMonthDays(month);
  const first = new Date(`${month}-01`);

  return (
    <div className="pb-2">
      <div className="space-y-4 px-4 pb-5 pt-5 sm:px-6 sm:pt-6">
        <div className="flex items-center justify-between gap-2">
          <h2
            aria-live="polite"
            className="text-2xl font-extrabold leading-none sm:text-[32px]"
          >
            {formatDate(first, { month: "long" })}{" "}
            <span className="font-medium text-fg-subtle">
              {formatDate(first, { year: "numeric" })}
            </span>
          </h2>
          <div className="flex items-center gap-2">
            {selected !== today && (
              <Button variant="ghost" size="sm" onClick={() => onSelect(today)}>
                Hari Ini
              </Button>
            )}
            <IconButton
              label="Bulan sebelumnya"
              icon={CaretLeftIcon}
              onClick={() => onMonthChange(shiftMonth(month, -1))}
            />
            <IconButton
              label="Bulan berikutnya"
              icon={CaretRightIcon}
              onClick={() => onMonthChange(shiftMonth(month, 1))}
            />
          </div>
        </div>
        {children}
      </div>

      <div className="grid grid-cols-7 px-1 sm:px-3">
        {WEEKDAYS.map((name, index) => (
          <span
            key={name}
            aria-hidden="true"
            className={cn(
              "pb-2 text-center text-[13px] font-semibold lg:px-3 lg:text-left",
              index === 6 ? "text-brand-text" : "text-fg-muted"
            )}
          >
            {name}
          </span>
        ))}
        {/* Kotak kosong di awal & akhir bulan tetap bergaris supaya barisnya utuh */}
        {Array.from({ length: offset }, (_, index) => (
          <span key={index} className="border-t border-line" />
        ))}
        {days.map((key, index) => {
          const sessions = sessionsByDate[key] ?? [];
          const isSelected = key === selected;
          const isToday = key === today;
          const isSunday = (offset + index) % 7 === 6;
          const dayState = getDayState(sessions);
          const { icon: DayIcon, text: dayText } = STATE_STYLES[dayState] ?? {};
          const visible =
            sessions.length > MAX_VISIBLE + 1 ? MAX_VISIBLE : sessions.length;

          return (
            <button
              key={key}
              type="button"
              aria-pressed={isSelected}
              aria-current={isToday ? "date" : undefined}
              aria-label={`${formatDate(new Date(key), {
                weekday: "long",
                day: "numeric",
                month: "long",
              })}, ${sessions.length ? `${sessions.length} sesi` : "tidak ada sesi"}${DAY_LABELS[dayState] ?? ""}`}
              onClick={() => onSelect(key)}
              className={cn(
                "flex h-[60px] min-w-0 flex-col items-center border-t border-line pt-1.5 text-fg focus-visible:!outline-offset-[-3px] lg:h-[108px] lg:items-start lg:pl-3 lg:pr-1 lg:pt-2",
                isSelected ? "bg-accent text-ink" : "hover:bg-surface"
              )}
            >
              <span
                className={cn(
                  "border-b-[3px] text-xl leading-tight tabular-nums lg:text-2xl",
                  sessions.length || isToday ? "font-extrabold" : "font-medium",
                  isToday
                    ? isSelected
                      ? "border-ink"
                      : "border-accent"
                    : "border-transparent",
                  !isSelected &&
                    (isSunday
                      ? "text-brand-text"
                      : !sessions.length && !isToday && "text-fg-subtle")
                )}
              >
                {Number(key.slice(8))}
              </span>

              {sessions.length > 0 && (
                <>
                  <span
                    className={cn(
                      "flex items-center gap-0.5 text-[11px] font-medium leading-4 lg:hidden",
                      !isSelected && dayText
                    )}
                  >
                    {DayIcon && <DayIcon size={10} aria-hidden="true" />}
                    {sessions.length} sesi
                  </span>
                  <span className="mt-1 hidden w-full text-left text-xs leading-[18px] lg:block">
                    {sessions.slice(0, visible).map((session) => {
                      const { icon: Icon, text } =
                        STATE_STYLES[getState(session)] ?? {};
                      const isOnline = session.type_pertemuan === "ONLINE";

                      return (
                        <span
                          key={session.id_jadwal}
                          className={cn("block truncate", !isSelected && text)}
                        >
                          {Icon && (
                            <Icon
                              size={11}
                              aria-hidden="true"
                              className="mr-0.5 inline align-[-1px]"
                            />
                          )}
                          <span className="font-bold tabular-nums">
                            {formatClock(session.waktu_mulai_efektif)}
                          </span>{" "}
                          <span
                            className={cn(
                              !isSelected &&
                                !text &&
                                (isOnline ? "text-info-text" : "text-brand-text")
                            )}
                          >
                            {isOnline ? "Online" : "Offline"}
                          </span>
                        </span>
                      );
                    })}
                    {visible < sessions.length && (
                      <span className="block font-medium">
                        +{sessions.length - visible} sesi
                      </span>
                    )}
                  </span>
                </>
              )}
            </button>
          );
        })}
        {Array.from({ length: (7 - ((offset + days.length) % 7)) % 7 }, (_, index) => (
          <span key={index} className="border-t border-line" />
        ))}
      </div>
    </div>
  );
}
