import { useCallback, useEffect, useRef, useState } from "react";

import {
  getAttendance,
  getMaterialProgress,
  getSessionRecap,
  getTryoutArrears,
} from "../services/classService";
import { getGroupOptions } from "../utils/classes";

const LOADERS = {
  attendance: getAttendance,
  sessions: getSessionRecap,
  materials: getMaterialProgress,
  tryouts: getTryoutArrears,
};
const MONTHLY = ["attendance", "sessions"];

// view: kunci LOADERS. month hanya berlaku untuk MONTHLY.
export default function useParticipantList(classItem, view, month) {
  // { key, view, rows, summary }
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const latest = useRef(0);
  const key = MONTHLY.includes(view) ? `${view}|${month}` : view;

  const load = useCallback(async () => {
    const request = ++latest.current;
    setError("");
    try {
      const data = await LOADERS[view](classItem, month);
      if (request === latest.current) setResult({ key, view, ...data });
    } catch (err) {
      if (request === latest.current) {
        setError(`${view === "sessions" ? "Sesi" : "Peserta"} gagal dimuat. ${err.message}`);
      }
    }
  }, [classItem, view, month, key]);

  useEffect(() => {
    load();
    window.addEventListener("focus", load);
    return () => window.removeEventListener("focus", load);
  }, [load]);

  const ready = result?.key === key;
  // Tetap ada saat berganti bulan, supaya filternya tidak hilang
  const current = result?.view === view && result.summary ? result : null;
  const recap = view === "attendance" ? current : null;
  return {
    rows: ready ? result.rows : [],
    summary: ready ? result.summary : null,
    hasRecap: recap !== null,
    months: current?.summary.daftar_bulan ?? [],
    groups: recap ? getGroupOptions(recap.rows) : [],
    ready,
    error,
    reload: load,
  };
}
