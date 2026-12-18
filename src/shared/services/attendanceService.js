import { api } from "../lib/api";

// Lokasi dikirim hanya bila ada; nama field bukti berbeda antara check-in dan check-out.
function toAttendanceForm({ id_jadwal, latitude, longitude, accuracy }) {
  const form = new FormData();
  form.append("id_jadwal", String(id_jadwal));
  Object.entries({ latitude, longitude, accuracy }).forEach(([key, value]) => {
    if (value != null) form.append(key, String(value));
  });
  return form;
}

export function mentorCheckIn({ evidence, ...fields }) {
  const body = toAttendanceForm(fields);
  if (evidence) body.append("evidence_url", evidence);
  return api("/absensi/mentor/check-in", { method: "POST", body });
}

export function mentorCheckOut({ evidence, ...fields }) {
  const body = toAttendanceForm(fields);
  if (evidence) body.append("evidence", evidence, evidence.name || "evidence.jpg");
  return api("/absensi/mentor/check-out", { method: "POST", body });
}

export function getMentorAttendanceStatus(idJadwal) {
  return api(`/absensi/mentor/${idJadwal}/status`);
}

export function getParticipantAttendance(idJadwal) {
  return api(`/absensi/peserta/jadwal/${idJadwal}`);
}

export function createParticipantAttendance(data) {
  return api("/absensi/peserta", { method: "POST", body: JSON.stringify(data) });
}

export function updateParticipantAttendance(idAbsensi, data) {
  return api(`/absensi/peserta/${idAbsensi}`, { method: "PATCH", body: JSON.stringify(data) });
}

export function deleteParticipantAttendance(idAbsensi) {
  return api(`/absensi/peserta/${idAbsensi}`, { method: "DELETE" });
}

// Rekap kehadiran peserta satu kelas (wali kelas). month: "YYYY-MM", kosong = keseluruhan.
function recapPath(idPaketKelas, month, suffix = "") {
  const query = month ? `?${new URLSearchParams({ bulan: month })}` : "";
  return `/absensi/rekap/kelas/${idPaketKelas}${suffix}${query}`;
}

export function getClassAttendanceRecap(idPaketKelas, month) {
  return api(recapPath(idPaketKelas, month));
}

export async function downloadClassAttendanceRecapPdf(idPaketKelas, month, filename) {
  const blob = await api(recapPath(idPaketKelas, month, "/export"), { responseType: "blob" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}
