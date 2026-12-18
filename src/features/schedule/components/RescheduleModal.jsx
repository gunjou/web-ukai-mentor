import { useId, useState } from "react";
import { CalendarBlankIcon } from "@phosphor-icons/react";

import { getClassName } from "../../../shared/lib/session";
import Alert from "../../../shared/ui/Alert";
import Button from "../../../shared/ui/Button";
import ClassChips from "../../../shared/ui/ClassChips";
import Field from "../../../shared/ui/Field";
import Modal from "../../../shared/ui/Modal";
import { rescheduleClasses } from "../services/scheduleService";
import { canReschedule, isMovedTogether } from "../utils/schedule";
import { isPast } from "../../../shared/lib/schedule";

// onChanged dipanggil juga bila baru sebagian yang pindah.
export default function RescheduleModal({ session, onClose, onChanged, onSaved }) {
  const formId = useId();
  const [time, setTime] = useState({
    date: session.tanggal_efektif,
    start: session.waktu_mulai_efektif.slice(0, 5),
    end: session.waktu_selesai_efektif.slice(0, 5),
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const change = (key) => (event) => {
    setTime({ ...time, [key]: event.target.value });
    setError("");
  };
  const together = isMovedTogether(session);
  const mustPick = !together && session.classes.length > 1;
  const [classId, setClassId] = useState(null);
  const classes = mustPick
    ? session.classes.filter((item) => item.id_jadwal === classId)
    : session.classes;
  const total = classes.length;

  async function submit(event) {
    event.preventDefault();
    if (total === 0) {
      setError("Pilih kelas yang akan dipindah.");
      return;
    }
    if (time.start >= time.end) {
      setError("Jam selesai harus setelah jam mulai.");
      return;
    }
    // Sesi bisa selesai selagi form ini terbuka
    if (!canReschedule(session)) {
      setError("Sesi ini baru saja selesai. Tutup form ini, lalu buka lagi detailnya.");
      return;
    }
    // Waktu lampau tidak bisa lagi di-check-in
    if (isPast(time.date, `${time.end}:00`)) {
      setError("Waktu baru sudah lewat. Pilih waktu yang akan datang.");
      return;
    }

    setSaving(true);
    setError("");
    try {
      await rescheduleClasses(classes, time);
    } catch (err) {
      setError(
        err.moved > 0
          ? `${err.moved} dari ${total} kelas sudah pindah, sisanya gagal (${err.message}). Tekan Simpan lagi agar semua kelas pindah.`
          : err.message
      );
      setSaving(false);
      onChanged();
      return;
    }
    onSaved(time.date, total);
  }

  return (
    <Modal
      open
      onClose={onClose}
      busy={saving}
      icon={CalendarBlankIcon}
      eyebrow={session.topik || "Jadwal Anda"}
      title="Jadwalkan Ulang"
      description={
        total > 1
          ? `Waktu baru berlaku untuk ${total} kelas sekaligus.`
          : mustPick
          ? "Waktu baru hanya berlaku untuk kelas yang dipilih."
          : "Waktu baru berlaku untuk kelas ini."
      }
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={saving}>
            Batal
          </Button>
          <Button type="submit" form={formId} loading={saving}>
            {total > 1 ? `Simpan untuk ${total} Kelas` : "Simpan"}
          </Button>
        </>
      }
    >
      <form id={formId} onSubmit={submit} className="space-y-4">
        {error && <Alert>{error}</Alert>}
        {mustPick && (
          <Field
            as="select"
            label="Kelas"
            placeholder="Pilih kelas"
            required
            options={session.classes.map((item) => ({
              value: item.id_jadwal,
              label: getClassName(item),
            }))}
            value={classId}
            onChange={(value) => {
              setClassId(value);
              setError("");
            }}
            disabled={saving}
          />
        )}
        <Field
          label="Tanggal"
          type="date"
          required
          value={time.date}
          onChange={change("date")}
          disabled={saving}
        />
        <div className="grid grid-cols-2 gap-3">
          <Field
            label="Jam mulai (WIB)"
            type="time"
            required
            value={time.start}
            onChange={change("start")}
            disabled={saving}
          />
          <Field
            label="Jam selesai (WIB)"
            type="time"
            required
            value={time.end}
            onChange={change("end")}
            disabled={saving}
          />
        </div>
        {!mustPick && <ClassChips classes={classes.map(getClassName)} />}
      </form>
    </Modal>
  );
}
