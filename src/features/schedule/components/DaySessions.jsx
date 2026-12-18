import { formatClock, getClassNames } from "../../../shared/lib/session";
import { formatDate } from "../../../shared/lib/week";
import Badge from "../../../shared/ui/Badge";
import EmptyState from "../../../shared/ui/EmptyState";
import Skeleton from "../../../shared/ui/Skeleton";
import { isRescheduled } from "../../../shared/lib/schedule";
import { getState } from "../utils/schedule";
import StateBadge from "./StateBadge";

// Lampiran berlaku untuk seluruh sesi, jadi diambil angka terbanyak di antara kelasnya
function getAttachmentCount(session, counts) {
  return Math.max(
    0,
    ...session.classes.map((item) => counts[item.id_jadwal] ?? 0)
  );
}

export default function DaySessions({
  date,
  sessions,
  counts,
  loading,
  filtered,
  showMentor,
  onOpen,
}) {
  return (
    <section
      aria-labelledby="day-sessions"
      className="overflow-hidden rounded-2xl border border-line bg-card lg:sticky lg:top-4"
    >
      <div className="border-b border-line px-5 py-4">
        <h2 id="day-sessions" className="text-base font-bold">
          {formatDate(new Date(date), {
            weekday: "long",
            day: "numeric",
            month: "long",
          })}
        </h2>
        {!loading && sessions.length > 0 && (
          <p className="text-[13px] text-fg-muted">{sessions.length} sesi</p>
        )}
      </div>

      {loading && (
        <div role="status" aria-label="Memuat jadwal" className="space-y-3 p-5">
          <Skeleton className="h-6 w-32" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-2/3" />
        </div>
      )}

      {!loading && sessions.length === 0 && (
        <EmptyState
          title="Tidak ada jadwal"
          description={
            filtered
              ? "Tidak ada yang cocok dengan filter di tanggal ini."
              : "Pilih tanggal lain yang bertanda di kalender."
          }
        />
      )}

      {!loading && sessions.length > 0 && (
        <ul className="divide-y divide-line lg:max-h-[calc(100dvh-12rem)] lg:overflow-y-auto">
          {sessions.map((session) => {
            const [first, ...others] = getClassNames(session);
            const attachments = getAttachmentCount(session, counts);

            return (
              <li key={session.id_jadwal}>
                <button
                  type="button"
                  aria-haspopup="dialog"
                  onClick={() => onOpen(session.id_jadwal)}
                  className="block w-full px-5 py-4 text-left hover:bg-surface focus-visible:!outline-offset-[-4px]"
                >
                  <span className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-lg font-extrabold tabular-nums">
                      {formatClock(session.waktu_mulai_efektif)}–
                      {formatClock(session.waktu_selesai_efektif)}
                    </span>
                    <Badge
                      tone={session.type_pertemuan === "ONLINE" ? "info" : "brand"}
                    >
                      {session.type_pertemuan}
                    </Badge>
                  </span>
                  <span className="mt-1 block text-sm font-semibold">
                    {first}
                    {others.length > 0 && ` +${others.length} kelas lain`}
                  </span>
                  <span className="block truncate text-[13px] text-fg-muted">
                    {session.topik || "Topik belum diisi"}
                  </span>
                  {showMentor && (
                    <span className="block truncate text-[13px] text-fg-muted">
                      {session.isOwn
                        ? "Anda mengajar"
                        : session.nama_mentor || "Mentor belum ada"}
                    </span>
                  )}
                  {(getState(session) !== "upcoming" ||
                    isRescheduled(session) ||
                    attachments > 0) && (
                    <span className="mt-2 flex flex-wrap gap-1.5">
                      <StateBadge session={session} />
                      {isRescheduled(session) && (
                        <Badge>Dijadwal ulang</Badge>
                      )}
                      {attachments > 0 && <Badge>{attachments} materi</Badge>}
                    </span>
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
