import { useCallback, useEffect, useRef, useState } from "react";

import { useToast } from "../../../context/ToastContext";
import {
  createParticipantAttendance,
  deleteParticipantAttendance,
  getParticipantAttendance,
  updateParticipantAttendance,
} from "../../../services/attendanceService";
import { getWeek } from "../../../shared/lib/week";
import { getWibNow } from "../../../utils/time";
import { getToday, recordMentorAttendance } from "../services/todayService";
import { getPhase, replaceMentor, replaceParticipant } from "../utils/session";

const STATUS_LABELS = {
  HADIR: "Hadir",
  IZIN: "Izin",
  SAKIT: "Sakit",
  ALPHA: "Alpha",
};

function readClock() {
  const wib = getWibNow();
  return {
    dateKey: getWeek(new Date()).find((day) => day.isToday).key,
    minutes: wib.getHours() * 60 + wib.getMinutes(),
  };
}

export default function useToday() {
  const toast = useToast();
  const [{ dateKey, minutes }, setClock] = useState(readClock);
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const saves = useRef(0);

  useEffect(() => {
    const timer = setInterval(() => setClock(readClock()), 15000);
    return () => clearInterval(timer);
  }, []);

  const reload = useCallback(async () => {
    const savesAtStart = saves.current;
    try {
      const today = await getToday(dateKey);
      // Ada yang disimpan selama memuat: hasil ini sudah basi
      if (saves.current !== savesAtStart) return;
      setData({ dateKey, ...today });
      setError("");
    } catch {
      setError("Jadwal hari ini gagal dimuat.");
    }
  }, [dateKey]);

  useEffect(() => {
    reload();
    window.addEventListener("focus", reload);
    return () => window.removeEventListener("focus", reload);
  }, [reload]);

  // status null = hapus catatan. Mengembalikan true bila tersimpan.
  const saveAttendance = useCallback(
    async (participant, status) => {
      const { id_jadwal, id_peserta, id_absensi_peserta } = participant;
      const apply = (changes) => {
        saves.current += 1;
        setData((current) => replaceParticipant(current, participant, changes));
      };
      const notifySaved = () =>
        toast.success(
          status === null
            ? "Catatan kehadiran dihapus."
            : `Kehadiran dicatat: ${STATUS_LABELS[status]}.`,
          { title: participant.nama }
        );
      saves.current += 1;

      try {
        if (status === null) {
          await deleteParticipantAttendance(id_absensi_peserta);
          apply({
            sudah_absen: false,
            status_kehadiran: "ALPHA",
            id_absensi_peserta: null,
            check_in_at: null,
          });
        } else {
          const response = participant.sudah_absen
            ? await updateParticipantAttendance(id_absensi_peserta, {
                status_kehadiran: status,
              })
            : await createParticipantAttendance({
                id_jadwal,
                id_peserta,
                status_kehadiran: status,
              });
          apply({
            sudah_absen: true,
            status_kehadiran: status,
            id_absensi_peserta: response.data.id_absensi_peserta,
          });
        }
        notifySaved();
        return true;
      } catch (err) {
        // Balasan gagal belum tentu tidak tersimpan (backend sebelum 2026-12-10 membalas
        // 400 setelah menyimpan; koneksi juga bisa putus di tengah), jadi cek data sebenarnya.
        const actual = await getParticipantAttendance(id_jadwal)
          .then(({ data: rows }) =>
            rows.find((item) => item.id_peserta === id_peserta)
          )
          .catch(() => null);

        if (actual) apply(actual);
        if (
          actual &&
          (actual.sudah_absen ? actual.status_kehadiran : null) === status
        ) {
          notifySaved();
          return true;
        }

        toast.error(
          err.status ? `Ditolak server (${err.status}): ${err.message}` : err.message,
          { title: `Kehadiran ${participant.nama} belum tersimpan`, duration: 8000 }
        );
        return false;
      }
    },
    [toast]
  );

  // Satu aksi untuk semua kelas dalam sesi. Melempar error bila ada yang gagal;
  // kelas yang sudah berhasil tetap tercatat dan dilewati saat diulang.
  const checkMentor = useCallback(
    async (session, action, evidence) => {
      // Backend tidak memeriksa jam check-in, jadi dijaga di sini dengan jam terbaru
      const clock = readClock();
      if (
        action === "check-in" &&
        (clock.dateKey !== session.tanggal_efektif ||
          getPhase(session, clock.minutes) !== "active")
      ) {
        throw new Error("Check-in hanya bisa dilakukan selama sesi berlangsung.");
      }

      const classes = session.classes.filter((item) => !item.id_mentorship);
      let skipped = 0;
      for (const { id_jadwal } of classes) {
        const mentor = await recordMentorAttendance(id_jadwal, action, evidence);
        if (mentor && !mentor.check_in_at) skipped += 1;
        saves.current += 1;
        setData((current) => replaceMentor(current, id_jadwal, mentor));
      }

      const label = action === "check-in" ? "Check-in" : "Check-out";
      if (skipped > 0) {
        toast.warning(
          `${skipped} kelas dilewati karena belum check-in. Hubungi admin.`,
          { duration: 8000 }
        );
      } else {
        toast.success(
          classes.length > 1
            ? `${label} berhasil untuk ${classes.length} kelas.`
            : `${label} berhasil.`
        );
      }
    },
    [toast]
  );

  // Lewat tengah malam, data kemarin tidak ditampilkan sebagai hari ini
  return {
    dateKey,
    now: minutes,
    data: data?.dateKey === dateKey ? data : null,
    error,
    reload,
    saveAttendance,
    checkMentor,
  };
}
