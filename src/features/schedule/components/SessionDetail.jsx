import { useEffect, useState } from "react";
import { CalendarBlankIcon } from "@phosphor-icons/react";

import { getLampiranGroup } from "../../../services/jadwalMateriService";
import { formatClock, getClassNames } from "../../../shared/lib/session";
import { formatDate } from "../../../shared/lib/week";
import Alert from "../../../shared/ui/Alert";
import Badge from "../../../shared/ui/Badge";
import Button from "../../../shared/ui/Button";
import ClassChips from "../../../shared/ui/ClassChips";
import Modal from "../../../shared/ui/Modal";
import Skeleton from "../../../shared/ui/Skeleton";
import {
  canReschedule,
  getState,
  isMovedTogether,
  isRescheduled,
} from "../utils/schedule";
import StateBadge from "./StateBadge";

const STATE_NOTES = {
  done: "Sudah terlaksana, jadi tidak bisa dijadwalkan ulang.",
  missed: "Anda tidak check-in di sesi ini. Jadwalkan ulang bila akan diganti.",
  past: "Status check-in belum diketahui, jadi belum bisa dijadwalkan ulang. Hubungi admin bila perlu diubah.",
};

const formatFullDate = (key) =>
  formatDate(new Date(key), {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

function Attachments({ session }) {
  const [items, setItems] = useState(null);
  const [failed, setFailed] = useState(false);
  const ids = session.classes.map((item) => item.id_jadwal).join();

  useEffect(() => {
    let active = true;
    setItems(null);
    setFailed(false);
    getLampiranGroup(ids.split(","))
      .then((data) => active && setItems(data))
      .catch(() => active && setFailed(true));
    return () => {
      active = false;
    };
  }, [ids]);

  if (failed) {
    return <Alert>Materi gagal dimuat. Tutup lalu buka lagi detail ini.</Alert>;
  }
  if (!items) return <Skeleton className="h-5 w-48" />;
  if (items.length === 0) {
    return <p className="text-sm text-fg-muted">Belum ada materi.</p>;
  }

  return (
    <ul className="space-y-2 text-sm">
      {items.map((item) => (
        <li key={item.id_materi} className="break-words">
          {/^https?:\/\//.test(item.url_file ?? "") ? (
            <a
              href={item.url_file}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold underline underline-offset-2"
            >
              {item.judul}
            </a>
          ) : (
            <span className="font-semibold">{item.judul}</span>
          )}
          <span className="text-fg-muted">
            {item.tipe_materi === "video" ? " (video)" : " (dokumen)"}
          </span>
        </li>
      ))}
    </ul>
  );
}

// Label di kiri isinya; di HP label pindah ke atas
function Row({ label, children }) {
  return (
    <div className="gap-4 border-t border-line py-3 sm:grid sm:grid-cols-[88px_minmax(0,1fr)]">
      <h3 className="mb-1.5 text-[13px] font-semibold leading-6 text-fg-muted sm:mb-0">
        {label}
      </h3>
      <div className="min-w-0">{children}</div>
    </div>
  );
}

export default function SessionDetail({
  session,
  onClose,
  onReschedule,
  onManageMaterial,
}) {
  const note = STATE_NOTES[getState(session)];

  return (
    <Modal
      open
      onClose={onClose}
      size="lg"
      icon={CalendarBlankIcon}
      eyebrow={session.isOwn ? "Jadwal Anda" : session.nama_mentor || "Mentor belum ada"}
      title={`${formatClock(session.waktu_mulai_efektif)}–${formatClock(
        session.waktu_selesai_efektif
      )} WIB`}
      description={formatFullDate(session.tanggal_efektif)}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Tutup
          </Button>
          {session.isOwn && canReschedule(session) && (
            <Button onClick={() => onReschedule(session)}>
              {isMovedTogether(session) ? "Jadwalkan Ulang Semua" : "Jadwalkan Ulang"}
            </Button>
          )}
        </>
      }
    >
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 pb-3">
        <p className="min-w-0 text-base font-bold">
          {session.topik || "Topik belum diisi"}
        </p>
        <div className="flex flex-wrap gap-1.5">
          <Badge tone={session.type_pertemuan === "ONLINE" ? "info" : "brand"}>
            {session.type_pertemuan}
          </Badge>
          <StateBadge session={session} />
          {isRescheduled(session) && <Badge>Dijadwal ulang</Badge>}
        </div>
      </div>

      {session.catatan && (
        <Row label="Catatan">
          <p className="whitespace-pre-line text-sm leading-6">{session.catatan}</p>
        </Row>
      )}
      {isRescheduled(session) && (
        <Row label="Jadwal awal">
          <p className="text-sm leading-6">
            {formatFullDate(session.tanggal)}, {formatClock(session.waktu_mulai)}–
            {formatClock(session.waktu_selesai)} WIB
          </p>
        </Row>
      )}
      <Row label={`${session.classes.length} kelas`}>
        <ClassChips classes={getClassNames(session)} className="" />
      </Row>
      {session.isOwn && (
        <Row label="Materi">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0 pt-0.5">
              <Attachments session={session} />
            </div>
            <Button
              variant="secondary"
              size="sm"
              className="-my-1"
              onClick={() => onManageMaterial(session)}
            >
              Kelola Materi
            </Button>
          </div>
        </Row>
      )}
      {session.isOwn && note && (
        <p className="border-t border-line pt-3 text-[13px] text-fg-muted">{note}</p>
      )}
    </Modal>
  );
}
