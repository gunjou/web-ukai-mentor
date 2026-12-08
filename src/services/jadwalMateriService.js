import { api } from "../utils/api";

/*
 * Lampiran materi untuk 1 group jadwal (semua kelas di waktu yang sama).
 * Mentor hanya bisa membuat & menghapus materi miliknya sendiri;
 * backend menolak (403) jadwal / materi yang bukan milik mentor ini.
 */
export async function getLampiranGroup(idJadwalList) {
  const params = new URLSearchParams();
  idJadwalList.forEach((id) => params.append("id_jadwal", String(id)));

  const response = await api(`/jadwal-materi/group?${params.toString()}`);
  return response?.data || [];
}

// Buat materi baru (modul Materi Offline) + langsung lampirkan ke semua jadwal grup
export async function buatMateriLampiran(idJadwalList, payload) {
  return api("/jadwal-materi/group/materi", {
    method: "POST",
    body: JSON.stringify({ ...payload, id_jadwal: idJadwalList }),
  });
}

// Nonaktifkan materi milik sendiri (hilang dari semua jadwal)
export async function hapusMateriLampiran(idMateri) {
  return api(`/jadwal-materi/materi/${idMateri}`, { method: "DELETE" });
}

// Jumlah lampiran per jadwal: { "<id_jadwal>": n }. Backend hanya menghitung jadwal milik mentor.
export async function getJumlahLampiran(idJadwalList) {
  if (!idJadwalList.length) return {};
  const params = new URLSearchParams();
  idJadwalList.forEach((id) => params.append("id_jadwal", String(id)));

  const response = await api(`/jadwal-materi/summary?${params.toString()}`);
  return response?.data || {};
}

// Jumlah materi pada 1 group = terbanyak di antara kelasnya (lampiran group sama untuk semua kelas)
export function getGroupLampiranCount(group, lampiranCounts = {}) {
  return Math.max(
    0,
    ...(group?.classes || []).map((item) => lampiranCounts[String(item.id_jadwal)] || 0),
  );
}
