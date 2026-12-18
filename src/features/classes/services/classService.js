import { getClassAttendanceRecap } from "../../../shared/services/attendanceService";
import { getClassParticipants } from "./participantService";
import { api } from "../../../shared/lib/api";
import { getStartedSessions, summarizeMaterials } from "../utils/classes";
import {
  toAttendanceDetail,
  toMaterialDetail,
  toTryoutDetail,
} from "../utils/participantDetail";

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
  const { id, type, isHomeroom } = classItem;

  if (type === "group") {
    const { data, meta } = await getGroupRecap(classItem, month);
    return { rows: data, summary: meta };
  }
  if (!isHomeroom) return { rows: await getClassParticipants(id), summary: null };

  const { data, meta } = await getClassAttendanceRecap(id, month);
  return { rows: data, summary: meta };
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

// suffix: bagian setelah id. month: "YYYY-MM", kosong = keseluruhan.
function getRecapPath({ id, type, groupId }, suffix, month) {
  const source = type === "group" ? `kelompok/${groupId}` : `kelas/${id}`;
  const query = month ? `?${new URLSearchParams({ bulan: month })}` : "";
  return `/absensi/rekap/${source}/${suffix}${query}`;
}

// Jumlah kehadiran per sesi, termasuk sesi mentor lain
export async function getSessionRecap(classItem, month) {
  const { data, meta } = await api(getRecapPath(classItem, "sesi", month));
  return { rows: getStartedSessions(data), summary: meta };
}

// Satu peserta, lihat participantDetail.js. Materi & tryout hanya untuk kelas perwalian.
export async function getParticipantDetail(classItem, participantId, view, month) {
  const { id } = classItem;

  if (view === "materials") {
    const query = new URLSearchParams({ id_paketkelas: id });
    const { data } = await api(`/materi/progress/monitoring/${participantId}?${query}`);
    return toMaterialDetail(data);
  }
  if (view === "tryouts") {
    const query = new URLSearchParams({ id_paketkelas: id, id_user: participantId });
    const { data } = await api(`/tryout/tunggakan/monitoring?${query}`);
    return toTryoutDetail(data);
  }

  const { data } = await api(getRecapPath(classItem, `peserta/${participantId}`, month));
  return toAttendanceDetail(data);
}
