import { useCallback } from "react";

import { useToast } from "../context/ToastContext";
import { saveParticipantAttendance } from "../services/participantAttendance";

const STATUS_LABELS = {
  HADIR: "Hadir",
  IZIN: "Izin",
  SAKIT: "Sakit",
  ALPHA: "Alpha",
};

/*
 * Simpan kehadiran peserta beserta toast-nya. status null = hapus catatan.
 * apply(participant, changes) memperbarui data di layar. Mengembalikan true bila tersimpan.
 */
export default function useSaveAttendance(apply) {
  const toast = useToast();

  return useCallback(
    async (participant, status) => {
      const { changes, error } = await saveParticipantAttendance(participant, status);
      if (changes) apply(participant, changes);

      if (error) {
        toast.error(
          error.status
            ? `Ditolak server (${error.status}): ${error.message}`
            : error.message,
          { title: `Kehadiran ${participant.nama} belum tersimpan`, duration: 8000 }
        );
        return false;
      }
      toast.success(
        status === null
          ? "Catatan kehadiran dihapus."
          : `Kehadiran dicatat: ${STATUS_LABELS[status]}.`,
        { title: participant.nama }
      );
      return true;
    },
    [apply, toast]
  );
}
