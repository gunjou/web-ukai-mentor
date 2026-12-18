import { useCallback, useEffect, useState } from "react";

import { getParticipantDetail } from "../services/classService";

// Tiap tab dimuat sekali saat pertama dibuka. view: kunci HOMEROOM_TABS.
export default function useParticipantDetail(classItem, participantId, view, month) {
  const [results, setResults] = useState({});
  const [errors, setErrors] = useState({});

  const load = useCallback(async () => {
    setErrors((current) => ({ ...current, [view]: "" }));
    try {
      const detail = await getParticipantDetail(classItem, participantId, view, month);
      setResults((current) => ({ ...current, [view]: detail }));
    } catch (err) {
      setErrors((current) => ({ ...current, [view]: `Rincian gagal dimuat. ${err.message}` }));
    }
  }, [classItem, participantId, view, month]);

  const detail = results[view];
  const loaded = detail !== undefined;
  useEffect(() => {
    if (!loaded) load();
  }, [loaded, load]);

  return { detail, error: errors[view], reload: load };
}
