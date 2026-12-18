import { useCallback, useEffect, useRef, useState } from "react";

import useSaveAttendance from "../../../shared/hooks/useSaveAttendance";
import { getSessionParticipants } from "../../../shared/services/participantAttendance";
import { replaceParticipant } from "../../../shared/lib/roster";

// Kehadiran peserta satu sesi. attendance null = masih dimuat.
export default function useSessionAttendance(session) {
  const [attendance, setAttendance] = useState(null);
  // Isi sesi tidak berubah selama detailnya terbuka
  const classes = useRef(session.classes);

  const reload = useCallback(async () => {
    const loaded = await getSessionParticipants(classes.current);
    // Coba lagi hanya mengisi yang gagal, supaya yang baru dicatat tidak tertimpa
    setAttendance((current) =>
      loaded.map((item, index) =>
        current?.[index].participants ? current[index] : item
      )
    );
  }, []);

  useEffect(() => {
    reload();
  }, [reload]);

  const apply = useCallback((participant, changes) => {
    setAttendance(
      (current) =>
        replaceParticipant(
          { sessions: [{ attendance: current }] },
          participant,
          changes
        ).sessions[0].attendance
    );
  }, []);

  return { attendance, reload, save: useSaveAttendance(apply) };
}
