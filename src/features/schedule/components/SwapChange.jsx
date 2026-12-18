import { ArrowRightIcon, ArrowsLeftRightIcon, UserIcon } from "@phosphor-icons/react";

import { formatClock, getClassName } from "../../../shared/lib/session";
import { formatDate } from "../../../shared/lib/week";
import ClassChips from "../../../shared/ui/ClassChips";
import { cn } from "../../../shared/lib/cn";

// Lembar kalender kecil; pembaca layar mendapat tanggal lengkapnya
function CalendarTile({ date }) {
  const day = new Date(date);

  return (
    <time
      dateTime={date}
      className="w-[72px] shrink-0 overflow-hidden rounded-xl border border-line bg-card text-center text-fg"
    >
      <span className="sr-only">
        {formatDate(day, { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
      </span>
      <span aria-hidden="true">
        <span className="block bg-brand py-1 text-xs font-semibold text-white">
          {formatDate(day, { month: "short", year: "numeric" })}
        </span>
        <span className="block pt-1.5 text-[28px] font-extrabold leading-none tabular-nums">
          {formatDate(day, { day: "numeric" })}
        </span>
        <span className="block pb-1.5 pt-1 text-xs font-semibold">
          {formatDate(day, { weekday: "long" })}
        </span>
      </span>
    </time>
  );
}

function GroupInfo({ group }) {
  const topics = [...new Set(group.jadwal.map((item) => item.topik).filter(Boolean))];

  return (
    <div className="mt-3 flex items-start gap-4">
      <CalendarTile date={group.tanggal} />
      <div className="min-w-0 text-sm">
        <p className="whitespace-nowrap text-lg font-extrabold leading-tight tabular-nums">
          {formatClock(group.waktu_mulai)}–{formatClock(group.waktu_selesai)} WIB
        </p>
        <p className="mt-1 break-words font-semibold">
          {topics.join(", ") || "Topik belum diisi"}
        </p>
        <ClassChips classes={group.jadwal.map(getClassName)} max={2} className="mt-2" />
      </div>
    </div>
  );
}

function MentorInfo({ name, replaces }) {
  return (
    <div className="mt-3 flex items-center gap-4">
      <span className="grid h-[72px] w-[72px] shrink-0 place-items-center rounded-xl border border-line bg-card">
        <UserIcon size={28} aria-hidden="true" />
      </span>
      <div className="min-w-0 text-sm">
        <p className="break-words text-lg font-extrabold leading-tight">{name}</p>
        <p className="mt-1 text-fg-muted">Menggantikan {replaces}</p>
      </div>
    </div>
  );
}

/*
 * Tukar: jadwal awal dan penggantinya. Pindah: jadwalnya dan mentor barunya.
 * current/replacement: grup jadwal. newMentor: { name, replaces }.
 * Sisi kanan kosong = placeholder. highlighted = perubahannya (akan) berlaku.
 */
export default function SwapChange({
  isMove,
  current,
  replacement,
  newMentor,
  placeholder,
  highlighted = true,
  className,
}) {
  const Icon = isMove ? ArrowRightIcon : ArrowsLeftRightIcon;
  const filled = isMove ? newMentor : replacement;

  return (
    <div className={cn("grid sm:grid-cols-2", className)}>
      <section className="min-w-0 bg-surface p-5 sm:p-6 sm:pr-8">
        <h3 className="text-sm font-semibold text-fg-muted">
          {isMove ? "Jadwal yang dipindahkan" : "Jadwal awal Anda"}
        </h3>
        <GroupInfo group={current} />
      </section>
      <section
        className={cn(
          "relative min-w-0 border-t border-line p-5 sm:border-l sm:border-t-0 sm:p-6 sm:pl-10",
          filled && highlighted ? "bg-accent-50" : "bg-surface"
        )}
      >
        <span className="absolute -top-5 right-5 grid h-10 w-10 place-items-center rounded-full border border-line bg-card sm:-left-5 sm:right-auto sm:top-1/2 sm:-translate-y-1/2">
          <Icon size={18} aria-hidden="true" className="rotate-90 sm:rotate-0" />
        </span>
        <h3 className="text-sm font-semibold text-fg-muted">
          {isMove ? "Mentor pengganti" : "Jadwal pengganti"}
        </h3>
        {!filled && <p className="mt-3 text-sm text-fg-muted">{placeholder}</p>}
        {filled && (isMove ? <MentorInfo {...newMentor} /> : <GroupInfo group={replacement} />)}
      </section>
    </div>
  );
}
