import { countParticipants } from "../utils/session";
import ParticipantBar from "./ParticipantBar";

// Dipakai juga di detail Jadwal
export default function Participants({ session }) {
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
