import Button from "../../../shared/ui/Button";
import { formatClock } from "../utils/session";

function describe({ state, checkInAt, checkOutAt, opensAt }, session) {
  switch (state) {
    case "private":
      return ["Belum tersedia", "Server belum mengirim status kehadiran untuk kelas private."];
    case "error":
      return ["Gagal dimuat", "Status check-in tidak bisa diambil dari server."];
    case "waiting":
      return [
        "Belum waktunya",
        `Check-in dibuka pukul ${formatClock(session.waktu_mulai_efektif)}.`,
      ];
    case "check-in":
      return [
        "Belum check-in",
        `Check-in ditutup pukul ${formatClock(session.waktu_selesai_efektif)}.`,
      ];
    case "teaching":
      return [
        `Check-in ${formatClock(checkInAt)}`,
        `Check-out dibuka pukul ${formatClock(opensAt)}.`,
      ];
    case "check-out":
      return ["Belum check-out", `Anda check-in pukul ${formatClock(checkInAt)}.`];
    case "done":
      return [
        "Sudah lengkap",
        `Check-in ${formatClock(checkInAt)}, check-out ${formatClock(checkOutAt)}.`,
      ];
    default:
      return ["Tidak check-in", "Waktu check-in sesi ini sudah lewat."];
  }
}

const ACTIONS = { "check-in": "Check-in", "check-out": "Check-out" };

export default function MentorCheck({ mentor, session, onOpen, onRetry }) {
  const [title, detail] = describe(mentor, session);

  return (
    <section aria-label="Kehadiran saya" className="flex h-full flex-col">
      <h3 className="text-[13px] font-semibold text-fg-subtle">Kehadiran saya</h3>
      <p className="mt-1 text-xl font-extrabold tabular-nums">{title}</p>
      <p className="mt-1 text-sm text-fg-muted">{detail}</p>
      <div className="mt-auto pt-4 empty:hidden">
        {ACTIONS[mentor.state] && (
          <Button className="w-full" onClick={onOpen}>
            {ACTIONS[mentor.state]}
          </Button>
        )}
        {mentor.state === "error" && (
          <Button variant="secondary" className="w-full" onClick={onRetry}>
            Coba Lagi
          </Button>
        )}
      </div>
    </section>
  );
}
