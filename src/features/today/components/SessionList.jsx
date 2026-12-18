import { useEffect, useRef } from "react";

import { cn } from "../../../shared/lib/cn";
import { getMentorState, getPhase } from "../utils/session";
import { formatClock, getClassNames } from "../../../shared/lib/session";

const PHASES = { upcoming: "Nanti", active: "Berlangsung", finished: "Selesai" };
const ATTENTION = {
  "check-in": "Belum check-in",
  "check-out": "Belum check-out",
  missed: "Tidak check-in",
};

// Di bawah 1024px berupa baris yang digeser ke samping, di atasnya daftar ke bawah.
export default function SessionList({ sessions, selectedId, now, onSelect }) {
  const listRef = useRef(null);

  // Sesi terpilih tidak tersembunyi di luar layar HP
  useEffect(() => {
    const list = listRef.current;
    const item = list.querySelector('[aria-pressed="true"]').parentElement;
    list.scrollLeft =
      item.offsetLeft - (list.clientWidth - item.offsetWidth) / 2;
  }, [selectedId]);

  return (
    <section
      aria-labelledby="today-sessions"
      className="overflow-hidden rounded-2xl border border-line bg-card lg:sticky lg:top-4"
    >
      <h2
        id="today-sessions"
        className="px-5 pb-2 pt-4 text-sm font-bold lg:pb-3 lg:pt-5 lg:text-base"
      >
        {sessions.length} sesi hari ini
      </h2>
      <ul
        ref={listRef}
        className="relative flex divide-x divide-line overflow-x-auto border-t border-line lg:block lg:divide-x-0 lg:divide-y"
      >
        {sessions.map((session) => {
          const selected = session.id_jadwal === selectedId;
          const attention = ATTENTION[getMentorState(session, now).state];
          const [first, ...others] = getClassNames(session);

          return (
            <li
              key={session.id_jadwal}
              className="min-w-[144px] max-w-[240px] flex-1 lg:max-w-none"
            >
              <button
                type="button"
                aria-pressed={selected}
                onClick={() => onSelect(session.id_jadwal)}
                className={cn(
                  "flex h-full w-full flex-col px-5 py-3 text-left focus-visible:!outline-offset-[-4px] lg:flex-row lg:gap-4 lg:py-4",
                  selected ? "bg-accent-50" : "hover:bg-surface"
                )}
              >
                <span className="block text-lg font-extrabold leading-6 tabular-nums">
                  {formatClock(session.waktu_mulai_efektif)}
                </span>
                <span className="block w-full min-w-0 flex-1">
                  <span
                    className={cn(
                      "block truncate text-sm leading-6",
                      selected ? "font-bold" : "font-semibold"
                    )}
                  >
                    {first}
                  </span>
                  <span
                    className={cn(
                      "block truncate text-[13px]",
                      attention
                        ? "font-semibold text-warning-text"
                        : "text-fg-muted"
                    )}
                  >
                    {attention ?? PHASES[getPhase(session, now)]}
                  </span>
                  {others.length > 0 && (
                    <span className="hidden text-[13px] text-fg-muted lg:block">
                      +{others.length} kelas lain
                    </span>
                  )}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
