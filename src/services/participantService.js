import { api } from "../utils/api";

export async function getMentorClasses() {
  // Backend membalas 404 bila mentor belum punya kelas
  const response = await api("/paket-kelas/mentor").catch((err) => {
    if (err.status === 404) return null;
    throw err;
  });

  return response?.data || [];
}

/*
 * Kelas + booster yang diampu, untuk picker halaman Peserta & Tunggakan Tryout.
 * Booster memakai id_paketkelas berprefix "b" (mis. "b12") agar picker yang ada tetap dipakai.
 */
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

export async function getClassParticipants(id_paketkelas) {
  if (!id_paketkelas) {
    return [];
  }

  const idBooster = getBoosterId(id_paketkelas);

  if (idBooster) {
    const response = await api(`/booster/mentor/me/${idBooster}`);

    return response?.data?.peserta || [];
  }

  const response = await api(
    `/absensi/kelas/peserta?id_paketkelas=${id_paketkelas}`
  );

  return response?.data || [];
}

export async function getTryoutArrearsMonitoring(id_paketkelas, id_user) {
  if (!id_paketkelas) {
    return [];
  }

  const idBooster = getBoosterId(id_paketkelas);
  const params = new URLSearchParams(
    idBooster
      ? { id_booster: idBooster }
      : { id_paketkelas: String(id_paketkelas) }
  );

  if (id_user) {
    params.set("id_user", String(id_user));
  }

  const response = await api(
    `/tryout/tunggakan/monitoring${idBooster ? "/booster" : ""}?${params}`
  );

  return response?.data ?? response ?? [];
}

export async function getMateriProgressMonitoring(id_paketkelas) {
  if (!id_paketkelas) {
    return [];
  }

  const params = new URLSearchParams({
    id_paketkelas: String(id_paketkelas),
  });

  const response = await api(`/materi/progress/monitoring?${params}`);

  return response?.data ?? response ?? [];
}
