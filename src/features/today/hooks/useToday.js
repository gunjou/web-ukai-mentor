import { useCallback, useEffect, useRef, useState } from "react";

import { useToast } from "../../../shared/context/ToastContext";
import { getWeek } from "../../../shared/lib/week";
import { getWibNow } from "../../../shared/lib/time";
import { getToday, recordMentorAttendance } from "../services/todayService";
import { getPhase, replaceMentor } from "../utils/session";
import useSaveAttendance from "../../../shared/hooks/useSaveAttendance";
import { replaceParticipant } from "../../../shared/lib/roster";

function readClock() {
  const wib = getWibNow();
  return {
    dateKey: getWeek(new Date()).find((day) => day.isToday).key,
    minutes: wib.getHours() * 60 + wib.getMinutes(),
  };
}

export default function useToday() {
  const toast = useToast();
  const [{ dateKey, minutes }, setClock] = useState(readClock);
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const saves = useRef(0);
  const currentDate = useRef(dateKey);
  currentDate.current = dateKey;

  useEffect(() => {
    const tick = () => setClock(readClock());
    const timer = setInterval(tick, 15000);
    // Timer tertunda saat HP terkunci/tab di latar: baca jam lagi begitu halaman terlihat
    window.addEventListener("focus", tick);
    document.addEventListener("visibilitychange", tick);
    return () => {
      clearInterval(timer);
      window.removeEventListener("focus", tick);
      document.removeEventListener("visibilitychange", tick);
    };
  }, []);

  const reload = useCallback(async () => {
    const savesAtStart = saves.current;
    try {
      const today = await getToday(dateKey);
      // Ada yang disimpan, atau tanggal berganti, selama memuat: hasil ini sudah basi
      if (saves.current !== savesAtStart || currentDate.current !== dateKey) return;
      setData({ dateKey, ...today });
      setError("");
    } catch {
      setError("Jadwal hari ini gagal dimuat.");
    }
  }, [dateKey]);

  useEffect(() => {
    reload();
    window.addEventListener("focus", reload);
    return () => window.removeEventListener("focus", reload);
  }, [reload]);

  const applyParticipant = useCallback((participant, changes) => {
    saves.current += 1;
    setData((current) => replaceParticipant(current, participant, changes));
  }, []);
  const saveParticipant = useSaveAttendance(applyParticipant);

  const saveAttendance = useCallback(
    (participant, status) => {
      saves.current += 1;
      return saveParticipant(participant, status);
    },
    [saveParticipant]
  );

  // Satu aksi untuk semua kelas dalam sesi. Melempar error bila ada yang gagal;
  // kelas yang sudah berhasil tetap tercatat dan dilewati saat diulang.
  const checkMentor = useCallback(
    async (session, action, evidence) => {
      // Backend tidak memeriksa jam check-in, jadi dijaga di sini dengan jam terbaru
      const clock = readClock();
      if (
        action === "check-in" &&
        (clock.dateKey !== session.tanggal_efektif ||
          getPhase(session, clock.minutes) !== "active")
      ) {
        throw new Error("Check-in hanya bisa dilakukan selama sesi berlangsung.");
      }

      const classes = session.classes.filter((item) => !item.id_mentorship);
      let skipped = 0;
      for (const { id_jadwal } of classes) {
        const mentor = await recordMentorAttendance(id_jadwal, action, evidence);
        if (mentor && !mentor.check_in_at) skipped += 1;
        saves.current += 1;
        setData((current) => replaceMentor(current, id_jadwal, mentor));
      }

      const label = action === "check-in" ? "Check-in" : "Check-out";
      if (skipped > 0) {
        toast.warning(
          `${skipped} kelas dilewati karena belum check-in. Hubungi admin.`,
          { duration: 8000 }
        );
      } else {
        toast.success(
          classes.length > 1
            ? `${label} berhasil untuk ${classes.length} kelas.`
            : `${label} berhasil.`
        );
      }
    },
    [toast]
  );

  // Lewat tengah malam, data kemarin tidak ditampilkan sebagai hari ini
  return {
    dateKey,
    now: minutes,
    data: data?.dateKey === dateKey ? data : null,
    error,
    reload,
    saveAttendance,
    checkMentor,
  };
}
