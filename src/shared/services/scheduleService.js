import { api } from "../lib/api";

export async function rescheduleSchedule(id, payload) {
  return api(`/jadwal/${id}`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}

// Semua sesi milik mentor ini; backend tidak memfilter tanggal untuk mentor.
export async function getOwnSessions() {
  const response = await api("/jadwal/v2/group");
  return response?.data ?? [];
}
