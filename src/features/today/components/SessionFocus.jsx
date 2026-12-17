import { formatDate } from "../../../shared/lib/week";
import Badge from "../../../shared/ui/Badge";
import ClassChips from "../../../shared/ui/ClassChips";
import {
  countParticipants,
  formatClock,
  formatDuration,
  getClassNames,
  getMentorState,
  getPhase,
  toMinutes,
} from "../utils/session";
import SessionMaterials from "../../schedule/components/SessionMaterials";
import MentorCheck from "./MentorCheck";
import ParticipantBar from "./ParticipantBar";

function describePhase(session, now) {
  const start = toMinutes(session.waktu_mulai_efektif);
  const end = toMinutes(session.waktu_selesai_efektif);

  switch (getPhase(session, now)) {
    case "upcoming":
      return `Mulai ${formatDuration(start - now)} lagi`;
    case "active":
      return end === now
        ? "Selesai sekarang"
        : `Berlangsung, sisa ${formatDuration(end - now)}`;
    default:
      return "Sudah selesai";
  }
}

function Participants({ session }) {
  const counts = countParticipants(session);
  const isPrivate = session.attendance.every((item) => item.isPrivate);

  if (!counts) {
    return (
      <p className="text-sm text-fg-muted">
        {isPrivate
          ? "Kehadiran peserta kelas private belum tersedia."
          : "Kehadiran peserta belum bisa dihitung karena ada daftar yang gagal dimuat."}
      </p>
    );
  }

  const total = Object.values(counts).reduce((sum, count) => sum + count, 0);
  if (total === 0) {
    return (
      <p className="text-sm text-fg-muted">
        Belum ada peserta terdaftar di sesi ini.
      </p>
    );
  }

  return (
    <>
      <p className="mb-4 text-sm text-fg-muted">
        <span className="text-xl font-extrabold tabular-nums text-fg">
          {total - counts.BELUM}
        </span>{" "}
        dari {total} peserta sudah dicatat
      </p>
      <ParticipantBar counts={counts} />
    </>
  );
}

export default function SessionFocus({
  session,
  now,
  onStart,
  onCheck,
  onRetry,
}) {
  return (
    <article className="rounded-2xl border border-line bg-card">
      <div className="grid grid-cols-[minmax(0,1fr)] md:grid-cols-[minmax(0,1fr)_260px]">
        <div className="p-5 md:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
            <time dateTime={session.tanggal_efektif} className="font-semibold">
              {formatDate(new Date(session.tanggal_efektif), {
                weekday: "long",
                day: "numeric",
                month: "long",
              })}
            </time>
            <Badge tone={session.type_pertemuan === "ONLINE" ? "info" : "brand"}>
              {session.type_pertemuan}
            </Badge>
          </div>

          <p className="mt-4 whitespace-nowrap text-[36px] font-extrabold leading-none tracking-tight tabular-nums min-[360px]:text-[40px] sm:text-[56px] md:mt-6 lg:text-[44px] min-[1400px]:text-[56px]">
            {formatClock(session.waktu_mulai_efektif)}–
            {formatClock(session.waktu_selesai_efektif)}
          </p>
          <p className="mt-2 text-sm font-semibold text-fg-muted">
            {describePhase(session, now)}
          </p>

          <h2 className="mt-4 text-base font-bold md:mt-6">
            {session.topik || "Topik belum diisi"}
          </h2>
          <ClassChips
            key={session.id_jadwal}
            classes={getClassNames(session)}
          />
        </div>

        <div className="border-t border-dashed border-fg-subtle p-5 md:border-l md:border-t-0 md:p-6">
          <MentorCheck
            key={session.id_jadwal}
            mentor={getMentorState(session, now)}
            session={session}
            onStart={onStart}
            onCheck={onCheck}
            onRetry={onRetry}
          />
        </div>
      </div>

      <section
        aria-label="Kehadiran peserta"
        className="border-t border-line p-5 md:p-6"
      >
        <Participants session={session} />
      </section>

      <section
        aria-label="Materi"
        className="border-t border-line px-5 py-4 md:px-6"
      >
        <SessionMaterials
          key={session.id_jadwal}
          compact
          session={session}
          onStart={onStart}
        />
      </section>
    </article>
  );
}
