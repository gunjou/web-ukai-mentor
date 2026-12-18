import { api } from "../lib/api";

// Materi dilampirkan ke satu grup jadwal (semua kelas di waktu yang sama).
// Backend menolak (403) jadwal atau materi yang bukan milik mentor ini.

function toQuery(idJadwalList) {
  const params = new URLSearchParams();
  idJadwalList.forEach((id) => params.append("id_jadwal", String(id)));
  return params.toString();
}

export async function getGroupMaterials(idJadwalList) {
  const response = await api(`/jadwal-materi/group?${toQuery(idJadwalList)}`);
  return response?.data || [];
}

// Buat materi baru (modul Materi Offline) dan langsung lampirkan ke semua jadwal grup
export function createGroupMaterial(idJadwalList, payload) {
  return api("/jadwal-materi/group/materi", {
    method: "POST",
    body: JSON.stringify({ ...payload, id_jadwal: idJadwalList }),
  });
}

// Nonaktifkan materi milik sendiri (hilang dari semua jadwal)
export function deleteMaterial(idMateri) {
  return api(`/jadwal-materi/materi/${idMateri}`, { method: "DELETE" });
}

// Jumlah lampiran per jadwal: { "<id_jadwal>": n }, hanya jadwal milik mentor ini
export async function getMaterialCounts(idJadwalList) {
  if (!idJadwalList.length) return {};
  const response = await api(`/jadwal-materi/summary?${toQuery(idJadwalList)}`);
  return response?.data || {};
}
