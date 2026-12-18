import { getClassAttendanceRecap } from "../../../shared/services/attendanceService";
import { getClassParticipants } from "./participantService";
import { api } from "../../../shared/lib/api";
import { addEmails, summarizeMaterials } from "../utils/classes";

const MATERIAL_PAGE_SIZE = 100; // batas tertinggi dari backend

// Semua sesi kelompok, termasuk yang diajar mentor lain
export function getGroupRecap({ groupId }, month) {
  const query = month ? `?${new URLSearchParams({ bulan: month })}` : "";
  return api(`/absensi/rekap/kelompok/${groupId}${query}`);
}

/*
 * Semua pemuat di bawah membalas { rows, summary }.
 * summary null = daftar peserta saja: % kehadiran kelas hanya untuk wali kelas.
 */
export async function getAttendance(classItem, month) {
  const { id, type, isHomeroom, isTaught } = classItem;

  if (type === "group") {
    const { data, meta } = await getGroupRecap(classItem, month);
    return { rows: data, summary: meta };
  }
  if (!isHomeroom) return { rows: await getClassParticipants(id), summary: null };

  const [recap, participants] = await Promise.all([
    getClassAttendanceRecap(id, month),
    // Hanya pelengkap email; backend membatasinya ke kelas yang diampu
    isTaught ? getClassParticipants(id).catch(() => []) : [],
  ]);
  return { rows: addEmails(recap.data, participants), summary: recap.meta };
}

export async function getMaterialProgress({ id }) {
  const getPage = (page) =>
    api(
      `/materi/progress/monitoring?${new URLSearchParams({
        id_paketkelas: id,
        page,
        limit: MATERIAL_PAGE_SIZE,
      })}`
    );

  const first = await getPage(1);
  const others = await Promise.all(
    Array.from({ length: Math.max(0, first.meta.total_page - 1) }, (_, index) =>
      getPage(index + 2)
    )
  );
  const rows = [first, ...others].flatMap((page) => page.data);
  return { rows, summary: summarizeMaterials(rows) };
}

export async function getTryoutArrears({ id }) {
  const { data } = await api(
    `/tryout/tunggakan/monitoring?${new URLSearchParams({ id_paketkelas: id })}`
  );
  return { rows: data.peserta, summary: data.summary };
}
