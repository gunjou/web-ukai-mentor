/*
 * Nama target jadwal booster. Dipakai sebagai fallback setelah nama_kelas / nama_kelompok,
 * sehingga tampilan jadwal kelas & kelompok lama tidak berubah.
 */
export function getBoosterName(item) {
  if (item?.nama_booster_kelompok) {
    return `${item.nama_booster_kelompok} (Kelompok Booster)`;
  }

  if (item?.nama_booster) {
    return `${item.nama_booster} (Booster)`;
  }

  return "";
}

/*
 * Kunci filter kelas di halaman jadwal: kelas tetap id_paketkelas,
 * booster memakai prefix agar tidak bentrok dengan id kelas.
 */
export function getClassFilterKey(item) {
  if (item?.id_paketkelas) return String(item.id_paketkelas);
  if (item?.id_booster_kelompok) return `bk${item.id_booster_kelompok}`;
  if (item?.id_booster) return `b${item.id_booster}`;
  return "";
}
