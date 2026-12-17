import { useCallback, useEffect, useRef, useState } from "react";

import { getRekapAbsensiKelas } from "../../../services/attendanceService";
import { getParticipants } from "../services/classService";
import { addEmails } from "../utils/classes";

async function fetchRecap(classItem, month) {
  const { id, isTaught } = classItem;
  const [recap, participants] = await Promise.all([
    getRekapAbsensiKelas(id, month),
    // Hanya pelengkap email; backend membatasinya ke kelas yang diampu
    isTaught ? getParticipants(classItem).catch(() => []) : [],
  ]);
  return { rows: addEmails(recap.data, participants), summary: recap.meta };
}

// Kehadiran hanya untuk wali kelas (summary terisi); yang lain daftar peserta saja.
export default function useParticipantList(classItem, month) {
  // { month, rows, summary }
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const latest = useRef(0);

  const load = useCallback(async () => {
    const request = ++latest.current;
    setError("");
    try {
      const data = classItem.isHomeroom
        ? await fetchRecap(classItem, month)
        : { rows: await getParticipants(classItem), summary: null };
      if (request === latest.current) setResult({ month, ...data });
    } catch (err) {
      if (request === latest.current) {
        setError(`Peserta gagal dimuat. ${err.message}`);
      }
    }
  }, [classItem, month]);

  useEffect(() => {
    load();
    window.addEventListener("focus", load);
    return () => window.removeEventListener("focus", load);
  }, [load]);

  const ready = result?.month === month;
  return {
    rows: ready ? result.rows : [],
    summary: ready ? result.summary : null,
    // Tetap ada saat berganti bulan, supaya filternya tidak hilang
    months: result?.summary?.daftar_bulan ?? [],
    ready,
    error,
    reload: load,
  };
}
