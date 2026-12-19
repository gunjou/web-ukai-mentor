import { api } from "../../../shared/lib/api";
import { getMentorAttendanceStatus } from "../../../shared/services/attendanceService";
import { rescheduleSchedule } from "../../../shared/services/scheduleService";
import { getClassName } from "../../../shared/lib/session";
import { groupProofs } from "../utils/proof";

// Jadwal semua kelas perwalian dalam satu bulan ("YYYY-MM"), satu baris per kelas.
export async function getHomeroomSchedules(month) {
  const response = await api(`/jadwal/wali-kelas?bulan=${month}`);
  return response?.data ?? [];
}

/*
 * Apakah mentor check-in di sesi ini, di kelas mana pun. Berhenti di kelas pertama
 * yang tercatat. null = tidak bisa diketahui (kelas private tidak punya status).
 */
export async function getSessionCheckIn(session) {
  const classes = session.classes.filter((item) => !item.id_mentorship);
  for (const { id_jadwal } of classes) {
    const { data } = await getMentorAttendanceStatus(id_jadwal);
    if (data.check_in_at) return true;
  }
  return classes.length > 0 ? false : null;
}

// Bukti check-in/out sesi yang diajar sendiri, lihat groupProofs.
export async function getSessionProofs(session) {
  const classes = session.classes.filter((item) => !item.id_mentorship);
  const records = await Promise.all(
    classes.map(async (item) => {
      const { data } = await getMentorAttendanceStatus(item.id_jadwal);
      return { ...data, className: getClassName(item) };
    })
  );
  return groupProofs(records);
}

/*
 * Pindahkan beberapa kelas ke waktu yang sama. Endpoint satu grup khusus admin,
 * jadi dikirim per kelas. Gagal di tengah aman diulang: yang sudah pindah dikirim
 * lagi dengan waktu yang sama. err.moved = jumlah kelas yang sudah pindah.
 */
export async function rescheduleClasses(classes, { date, start, end }) {
  let moved = 0;
  for (const { id_jadwal } of classes) {
    try {
      await rescheduleSchedule(id_jadwal, {
        tanggal_reschedule: date,
        waktu_mulai_reschedule: `${start}:00`,
        waktu_selesai_reschedule: `${end}:00`,
      });
    } catch (err) {
      err.moved = moved;
      throw err;
    }
    moved += 1;
  }
}
