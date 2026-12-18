// Nama target jadwal booster; fallback setelah nama_kelas / nama_kelompok.
export function getBoosterName(item) {
  return item?.nama_booster ? `${item.nama_booster} (Booster)` : "";
}

// Kunci filter kelas: id_paketkelas, atau booster berprefix "b" supaya tidak bentrok.
export function getClassFilterKey(item) {
  if (item?.id_paketkelas) return String(item.id_paketkelas);
  if (item?.id_booster) return `b${item.id_booster}`;
  return "";
}
