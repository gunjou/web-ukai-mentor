import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { getMaterialCounts } from "../../../shared/services/materialService";
import { getHomeroomStatus } from "../../../shared/services/profileService";
import { getHomeroomSchedules, getSessionCheckIn } from "../services/scheduleService";
import { getSessionKey, getState, mergeSessions } from "../utils/schedule";
import { getOwnSessions } from "../../../shared/services/scheduleService";

const PARALLEL_CHECKS = 4;

export default function useSchedule(month) {
  // { sessions, homeroom }: homeroom = kelas perwalian, null bila bukan wali kelas
  const [own, setOwn] = useState(null);
  const [homeroom, setHomeroom] = useState(null);
  const [counts, setCounts] = useState({});
  // Per sesi, lihat getSessionKey; diisi bertahap
  const [checkIns, setCheckIns] = useState({});
  const checked = useRef(new Set());
  const [errors, setErrors] = useState({});
  const monthRequest = useRef(0);
  const setError = (key, message) =>
    setErrors((current) => ({ ...current, [key]: message }));

  const loadOwn = useCallback(async () => {
    try {
      const [sessions, status] = await Promise.all([
        getOwnSessions(),
        getHomeroomStatus().catch(() => null),
      ]);
      setOwn((current) => ({
        sessions,
        homeroom: status
          ? status.isWaliKelas
            ? status.kelas
            : null
          : current?.homeroom ?? null,
      }));
      setError("own", "");
      setError(
        "status",
        status ? "" : "Status wali kelas gagal diperiksa. Jadwal kelas perwalian mungkin tidak tampil."
      );
    } catch {
      setError("own", "Jadwal gagal dimuat.");
    }
  }, []);

  const isHomeroom = Boolean(own?.homeroom);

  const loadHomeroom = useCallback(async () => {
    if (!isHomeroom) return;
    const request = ++monthRequest.current;
    try {
      const rows = await getHomeroomSchedules(month);
      // Sudah pindah bulan selama memuat
      if (request !== monthRequest.current) return;
      setHomeroom({ month, rows });
      setError("homeroom", "");
    } catch {
      if (request !== monthRequest.current) return;
      setError("homeroom", "Jadwal kelas perwalian gagal dimuat.");
    }
  }, [isHomeroom, month]);

  useEffect(() => {
    loadOwn();
    window.addEventListener("focus", loadOwn);
    return () => window.removeEventListener("focus", loadOwn);
  }, [loadOwn]);

  useEffect(() => {
    setError("homeroom", "");
    loadHomeroom();
    window.addEventListener("focus", loadHomeroom);
    return () => window.removeEventListener("focus", loadHomeroom);
  }, [loadHomeroom]);

  const homeroomReady = !isHomeroom || homeroom?.month === month;

  const sessions = useMemo(
    () =>
      mergeSessions(
        own?.sessions ?? [],
        isHomeroom && homeroom?.month === month ? homeroom.rows : [],
        month
      ),
    [own, isHomeroom, homeroom, month]
  );

  // Daftar jadwal tidak memuat check-in, jadi ditanyakan untuk sesi sendiri yang sudah lewat
  useEffect(() => {
    const queue = sessions.filter(
      (session) =>
        session.isOwn &&
        getState(session) !== "upcoming" &&
        !checked.current.has(getSessionKey(session))
    );
    queue.forEach((session) => checked.current.add(getSessionKey(session)));

    async function work() {
      while (queue.length > 0) {
        const session = queue.shift();
        const key = getSessionKey(session);
        try {
          const checkedIn = await getSessionCheckIn(session);
          setCheckIns((current) => ({ ...current, [key]: checkedIn }));
        } catch {
          // Dicoba lagi saat data dimuat ulang
          checked.current.delete(key);
        }
      }
    }
    for (let index = 0; index < PARALLEL_CHECKS; index += 1) work();
  }, [sessions]);

  const sessionsWithCheckIn = useMemo(
    () =>
      sessions.map((session) =>
        session.isOwn
          ? { ...session, checkedIn: checkIns[getSessionKey(session)] }
          : session
      ),
    [sessions, checkIns]
  );

  // Backend hanya menghitung lampiran jadwal milik mentor sendiri
  const ownIds = sessions
    .filter((session) => session.isOwn)
    .flatMap((session) => session.classes.map((item) => item.id_jadwal))
    .join();

  const loadCounts = useCallback(async () => {
    if (!ownIds) return;
    const ids = ownIds.split(",");
    const result = await getMaterialCounts(ids).catch(() => null);
    if (!result) return;
    // Jadwal yang materinya habis dihapus bisa tidak ada di balasan
    const empty = Object.fromEntries(ids.map((id) => [id, 0]));
    setCounts((current) => ({ ...current, ...empty, ...result }));
  }, [ownIds]);

  useEffect(() => {
    loadCounts();
  }, [loadCounts]);

  return {
    sessions: sessionsWithCheckIn,
    ownSessions: own?.sessions ?? [],
    homeroomClasses: own?.homeroom ?? null,
    homeroomRows: homeroom?.month === month ? homeroom.rows : [],
    counts,
    loaded: Boolean(own),
    loading: !own || !homeroomReady,
    error: errors.own || errors.homeroom || errors.status || "",
    reload: () => Promise.all([loadOwn(), loadHomeroom()]),
    reloadCounts: loadCounts,
  };
}
