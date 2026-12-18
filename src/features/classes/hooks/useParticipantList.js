import { useCallback, useEffect, useRef, useState } from "react";

import {
  getAttendance,
  getMaterialProgress,
  getTryoutArrears,
} from "../services/classService";

const LOADERS = {
  attendance: getAttendance,
  materials: getMaterialProgress,
  tryouts: getTryoutArrears,
};

// view: kunci LOADERS. month hanya berlaku untuk attendance.
export default function useParticipantList(classItem, view, month) {
  // { key, rows, summary }
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const latest = useRef(0);
  const key = view === "attendance" ? `${view}|${month}` : view;

  const load = useCallback(async () => {
    const request = ++latest.current;
    setError("");
    try {
      const data = await LOADERS[view](classItem, month);
      if (request === latest.current) setResult({ key, ...data });
    } catch (err) {
      if (request === latest.current) {
        setError(`Peserta gagal dimuat. ${err.message}`);
      }
    }
  }, [classItem, view, month, key]);

  useEffect(() => {
    load();
    window.addEventListener("focus", load);
    return () => window.removeEventListener("focus", load);
  }, [load]);

  const ready = result?.key === key;
  return {
    rows: ready ? result.rows : [],
    summary: ready ? result.summary : null,
    // Tetap ada saat berganti bulan, supaya filternya tidak hilang
    months: (view === "attendance" && result?.summary?.daftar_bulan) || [],
    ready,
    error,
    reload: load,
  };
}
