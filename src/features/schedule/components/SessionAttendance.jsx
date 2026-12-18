import { useState } from "react";
import { FilePdfIcon, UsersIcon } from "@phosphor-icons/react";

import { formatClock } from "../../../shared/lib/session";
import { formatDate } from "../../../shared/lib/week";
import Button from "../../../shared/ui/Button";
import Modal from "../../../shared/ui/Modal";
import Skeleton from "../../../shared/ui/Skeleton";
import { exportAttendancePdf } from "../utils/attendancePdf";
import ParticipantRoster from "../../../shared/components/ParticipantRoster";
import ParticipantSummary from "../../../shared/components/ParticipantSummary";
import useSessionAttendance from "../hooks/useSessionAttendance";
import { getRoster } from "../../../shared/lib/roster";

// Kehadiran peserta sesi yang sudah lewat: ringkasan, daftar yang bisa diubah, dan PDF.
export default function SessionAttendance({ session }) {
  const { attendance, reload, save } = useSessionAttendance(session);
  const [open, setOpen] = useState(false);

  if (!attendance) {
    return (
      <div role="status" aria-label="Memuat kehadiran peserta">
        <Skeleton className="h-6 w-48 max-w-full" />
      </div>
    );
  }

  const recorded = { ...session, attendance };
  const { participants, failed } = getRoster(recorded);

  function exportPdf() {
    exportAttendancePdf(
      session.classes
        .map((item, index) => ({
          schedule: { ...session, ...item },
          participants: attendance[index].participants,
        }))
        .filter((report) => report.participants?.length > 0)
    );
  }

  return (
    <>
      <ParticipantSummary session={recorded} />
      {(participants.length > 0 || failed.length > 0) && (
        <Button
          className="mt-4"
          variant="secondary"
          size="sm"
          icon={UsersIcon}
          onClick={() => setOpen(true)}
        >
          Lihat Peserta
        </Button>
      )}
      <Modal
        open={open}
        onClose={() => setOpen(false)}
        size="xl"
        icon={UsersIcon}
        title="Kehadiran Peserta"
        description={`${formatDate(new Date(session.tanggal_efektif), {
          weekday: "long",
          day: "numeric",
          month: "long",
          year: "numeric",
        })}, ${formatClock(session.waktu_mulai_efektif)}–${formatClock(
          session.waktu_selesai_efektif
        )} WIB`}
        footer={
          <>
            <Button variant="secondary" onClick={() => setOpen(false)}>
              Tutup
            </Button>
            {/* Daftar yang gagal dimuat akan hilang dari PDF tanpa terlihat */}
            <Button
              icon={FilePdfIcon}
              onClick={exportPdf}
              disabled={failed.length > 0}
            >
              Unduh PDF
            </Button>
          </>
        }
      >
        <ParticipantRoster session={recorded} onSave={save} onRetry={reload} />
      </Modal>
    </>
  );
}
