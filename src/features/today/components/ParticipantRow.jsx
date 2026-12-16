import { useState } from "react";
import { ArrowCounterClockwiseIcon } from "@phosphor-icons/react";

import IconButton from "../../../shared/ui/IconButton";
import Segmented from "../../../shared/ui/Segmented";
import { formatClock } from "../utils/session";

const OPTIONS = [
  { value: "HADIR", label: "Hadir", tone: "success" },
  { value: "IZIN", label: "Izin", tone: "warning" },
  { value: "SAKIT", label: "Sakit", tone: "info" },
  { value: "ALPHA", label: "Alpha", tone: "danger" },
];

function describe(participant) {
  if (!participant.sudah_absen) return "Belum dicatat";
  return participant.check_in_at
    ? `Check-in ${formatClock(participant.check_in_at)}`
    : "Dicatat mentor";
}

export default function ParticipantRow({
  participant,
  showClass,
  onSave,
  onRemove,
}) {
  const [pending, setPending] = useState(null);
  const saved = participant.sudah_absen ? participant.status_kehadiran : null;

  async function handleChange(status) {
    // Tidak memakai disabled, supaya fokus keyboard tidak hilang saat menyimpan
    if (pending) return;
    setPending(status);
    await onSave(participant, status);
    setPending(null);
  }

  return (
    <li
      aria-busy={Boolean(pending)}
      className="grid grid-cols-[minmax(0,1fr)_32px] items-center gap-x-2 gap-y-2.5 border-t border-line px-5 py-3 sm:grid-cols-[minmax(0,1fr)_auto_32px] md:px-6"
    >
      <div className="min-w-0">
        <p className="truncate text-sm font-semibold">{participant.nama}</p>
        <p className="truncate text-[13px] text-fg-muted">
          {pending ? "Menyimpan…" : describe(participant)}
          {showClass && ` · ${participant.className}`}
        </p>
      </div>
      {/* HP: satu baris penuh di bawah nama, jauh dari tombol hapus */}
      <Segmented
        label={`Kehadiran ${participant.nama}`}
        options={OPTIONS}
        value={pending ?? saved}
        onChange={handleChange}
        className="order-last col-span-2 sm:order-none sm:col-span-1"
      />
      {/* Tempatnya tetap ada supaya pilihan status sejajar di semua baris */}
      <span className="h-8">
        {saved && !pending && (
          <IconButton
            label={`Hapus catatan ${participant.nama}`}
            icon={ArrowCounterClockwiseIcon}
            danger
            onClick={() => onRemove(participant)}
          />
        )}
      </span>
    </li>
  );
}
