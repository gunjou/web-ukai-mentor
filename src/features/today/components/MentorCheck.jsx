import { useState } from "react";

import Alert from "../../../shared/ui/Alert";
import Button from "../../../shared/ui/Button";
import { formatClock } from "../../../shared/lib/session";
import CheckModal from "./CheckModal";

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

// onStart: mentor mulai mencatat sesi ini. onCheck(action, evidence) melempar error bila gagal.
export default function MentorCheck({
  mentor,
  session,
  onStart,
  onCheck,
  onRetry,
}) {
  const [title, detail] = describe(mentor, session);
  // Aksi yang modalnya terbuka; tetap sama walau jam berganti selama modal terbuka
  const [opened, setOpened] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(action, evidence) {
    setBusy(true);
    setError("");
    try {
      await onCheck(action, evidence);
      return true;
    } catch (err) {
      setError(err.message);
      return false;
    } finally {
      setBusy(false);
    }
  }

  function handleClick() {
    onStart();
    setError("");
    if (session.type_pertemuan === "ONLINE") submit(mentor.state);
    else setOpened(mentor.state);
  }

  function closeModal() {
    setOpened(null);
    setError("");
  }

  return (
    <section aria-label="Kehadiran saya" className="flex h-full flex-col">
      <h3 className="text-[13px] font-semibold text-fg-subtle">Kehadiran saya</h3>
      <p className="mt-1 text-xl font-extrabold tabular-nums">{title}</p>
      <p className="mt-1 text-sm text-fg-muted">{detail}</p>
      {error && !opened && (
        <div className="mt-3">
          <Alert>{error}</Alert>
        </div>
      )}
      <div className="mt-auto pt-4 empty:hidden">
        {ACTIONS[mentor.state] && (
          <Button className="w-full" onClick={handleClick} loading={busy}>
            {ACTIONS[mentor.state]}
          </Button>
        )}
        {mentor.state === "error" && (
          <Button variant="secondary" className="w-full" onClick={onRetry}>
            Coba Lagi
          </Button>
        )}
      </div>
      <CheckModal
        open={Boolean(opened)}
        label={ACTIONS[opened]}
        classCount={session.classes.length}
        busy={busy}
        error={error}
        onClose={closeModal}
        onSubmit={(evidence) => submit(opened, evidence)}
      />
    </section>
  );
}
