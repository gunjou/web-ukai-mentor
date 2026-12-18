import { api } from "../../../shared/lib/api";

async function getMentorClasses() {
  // Backend membalas 404 bila mentor belum punya kelas
  const response = await api("/paket-kelas/mentor").catch((err) => {
    if (err.status === 404) return null;
    throw err;
  });

  return response?.data || [];
}

// Kelas + booster yang diampu. Booster memakai id_paketkelas berprefix "b" (mis. "b12").
export async function getMentorClassesWithBooster() {
  const [classes, boosters] = await Promise.all([
    getMentorClasses(),
    api("/booster/mentor/me")
      .then((response) => response?.data || [])
      .catch(() => []), // booster gagal dimuat tidak boleh menghalangi daftar kelas
  ]);

  return [
    ...classes,
    ...boosters.map((item) => ({
      id_paketkelas: `b${item.id_booster}`,
      id_booster: item.id_booster,
      nama_kelas: `${item.nama_booster} (Booster)`,
      nama_batch: item.nama_batch,
      jumlah_peserta: item.jumlah_peserta,
    })),
  ];
}

function getBoosterId(id) {
  return String(id).startsWith("b") ? String(id).slice(1) : null;
}

export async function getClassParticipants(idPaketKelas) {
  if (!idPaketKelas) return [];

  const idBooster = getBoosterId(idPaketKelas);
  if (idBooster) {
    const response = await api(`/booster/mentor/me/${idBooster}`);
    return response?.data?.peserta || [];
  }

  const response = await api(`/absensi/kelas/peserta?id_paketkelas=${idPaketKelas}`);
  return response?.data || [];
}
