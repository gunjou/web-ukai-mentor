import { useCallback, useEffect, useState } from "react";

import {
  buatMateriLampiran,
  getLampiranGroup,
  hapusMateriLampiran,
} from "../../../services/jadwalMateriService";

// Materi satu sesi; berlaku untuk semua kelasnya. onChanged: setelah ditambah atau dihapus.
export default function useMaterials(session, onChanged) {
  const ids = session.classes.map((item) => item.id_jadwal).join();
  const [items, setItems] = useState(null);
  const [failed, setFailed] = useState(false);

  const reload = useCallback(async () => {
    setFailed(false);
    try {
      setItems(await getLampiranGroup(ids.split(",")));
    } catch {
      setFailed(true);
    }
  }, [ids]);

  useEffect(() => {
    reload();
  }, [reload]);

  async function add(material) {
    const list = ids.split(",").map(Number);
    const isSame = (item) =>
      item.judul === material.judul && item.url_file === material.url_file;
    const known = new Set(items?.map((item) => item.id_materi));

    try {
      await buatMateriLampiran(list, material);
    } catch (err) {
      // Balasan gagal belum tentu tidak tersimpan; tanpa ini, mengulang membuat materi ganda
      const actual = await getLampiranGroup(list).catch(() => null);
      const saved =
        items && actual?.some((item) => isSame(item) && !known.has(item.id_materi));
      if (!saved) throw err;
    }
    await reload();
    onChanged?.();
  }

  async function remove(item) {
    await hapusMateriLampiran(item.id_materi);
    await reload();
    onChanged?.();
  }

  return { items, failed, reload, add, remove };
}
