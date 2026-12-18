import { useCallback, useEffect, useState } from "react";

import { getMentorClassesWithBooster } from "../services/participantService";
import { getHomeroomStatus } from "../../../shared/services/profileService";
import { getStudyGroups, mergeClasses, summarizeSessions } from "../utils/classes";
import { getOwnSessions } from "../../../shared/services/scheduleService";

// sessions: lihat summarizeSessions; null = gagal dimuat
export default function useClasses() {
  // null = belum dimuat
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setError("");
    try {
      const [taught, status, sessions] = await Promise.all([
        getMentorClassesWithBooster(),
        getHomeroomStatus().catch(() => null),
        getOwnSessions().catch(() => null),
      ]);
      setData({
        classes: [
          ...mergeClasses(taught, status?.kelas ?? []),
          ...getStudyGroups(sessions ?? []),
        ],
        sessions: sessions && summarizeSessions(sessions),
      });
      setError(
        [
          !status &&
            "Status wali kelas gagal diperiksa. Rekap kehadiran mungkin tidak tampil.",
          !sessions && "Jadwal gagal dimuat. Kelompok dan sesi berikutnya tidak tampil.",
        ]
          .filter(Boolean)
          .join(" ")
      );
    } catch (err) {
      setError(`Kelas gagal dimuat. ${err.message}`);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return {
    classes: data?.classes ?? null,
    sessions: data?.sessions ?? null,
    error,
    reload: load,
  };
}
