import { api } from "../utils/api";

/*
 * ==========================================
 * MENTOR CHECK-IN
 * ==========================================
 */

export async function mentorCheckIn({
  id_jadwal,
  latitude,
  longitude,
  accuracy,
  evidence,
}) {
  const formData = new FormData();

  formData.append("id_jadwal", String(id_jadwal));

  if (latitude !== undefined && latitude !== null) {
    formData.append("latitude", String(latitude));
  }

  if (longitude !== undefined && longitude !== null) {
    formData.append("longitude", String(longitude));
  }

  if (accuracy !== undefined && accuracy !== null) {
    formData.append("accuracy", String(accuracy));
  }

  if (evidence) {
    formData.append("evidence_url", evidence);
  }

  return api("/absensi/mentor/check-in", {
    method: "POST",
    body: formData,
  });
}

/*
 * ==========================================
 * MENTOR CHECK-OUT
 * ==========================================
 */

export async function mentorCheckOut({
  id_jadwal,
  latitude,
  longitude,
  accuracy,
  evidence,
}) {
  const formData = new FormData();

  formData.append("id_jadwal", String(id_jadwal));

  if (latitude !== undefined && latitude !== null) {
    formData.append("latitude", String(latitude));
  }

  if (longitude !== undefined && longitude !== null) {
    formData.append("longitude", String(longitude));
  }

  if (accuracy !== undefined && accuracy !== null) {
    formData.append("accuracy", String(accuracy));
  }

  if (evidence) {
    formData.append("evidence", evidence, evidence.name || "evidence.jpg");
  }

  return api("/absensi/mentor/check-out", {
    method: "POST",
    body: formData,
  });
}

export async function getMentorAttendanceStatus(idJadwal) {
  return api(`/absensi/mentor/${idJadwal}/status`);
}

export async function getParticipantAttendance(id_jadwal) {
  return api(`/absensi/peserta/jadwal/${id_jadwal}`, {
    method: "GET",
  });
}

export async function createParticipantAttendance(data) {
  return api("/absensi/peserta", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export async function updateParticipantAttendance(idAbsensi, data) {
  return api(`/absensi/peserta/${idAbsensi}`, {
    method: "PATCH",
    body: JSON.stringify(data),
  });
}

export async function deleteParticipantAttendance(idAbsensi) {
  return api(`/absensi/peserta/${idAbsensi}`, {
    method: "DELETE",
  });
}

/*
 * ==========================================
 * REKAP ABSENSI PESERTA PER KELAS (WALI KELAS)
 * bulan: "YYYY-MM", kosong = keseluruhan
 * ==========================================
 */

export function getRekapAbsensiKelas(id_paketkelas, bulan) {
  const query = bulan ? `?${new URLSearchParams({ bulan })}` : "";

  return api(`/absensi/rekap/kelas/${id_paketkelas}${query}`);
}

export async function downloadRekapAbsensiKelasPdf(id_paketkelas, bulan, filename) {
  const query = bulan ? `?${new URLSearchParams({ bulan })}` : "";

  const blob = await api(`/absensi/rekap/kelas/${id_paketkelas}/export${query}`, {
    responseType: "blob",
  });

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = filename;
  link.click();

  URL.revokeObjectURL(url);
}
