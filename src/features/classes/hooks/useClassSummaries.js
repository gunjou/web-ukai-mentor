import { useCallback, useEffect, useRef, useState } from "react";

import { getRekapAbsensiKelas } from "../../../services/attendanceService";
import { getParticipants } from "../services/classService";
import { summarizeRecap } from "../utils/classes";

async function fetchSummary(item) {
  if (item.isHomeroom) return summarizeRecap(await getRekapAbsensiKelas(item.id));
  return { total: item.total ?? (await getParticipants(item)).length };
}

/*
 * Hanya kelas yang sedang tampil (visible) yang dimuat, sekali saja.
 * summaries: { [id]: { total, rate?, ranked? } | { failed: true } }, diisi bertahap.
 */
export default function useClassSummaries(visible) {
  const [summaries, setSummaries] = useState({});
  const requested = useRef(new Set());

  const load = useCallback((items) => {
    items.forEach(async (item) => {
      requested.current.add(item.id);
      const summary = await fetchSummary(item).catch(() => ({ failed: true }));
      setSummaries((current) => ({ ...current, [item.id]: summary }));
    });
  }, []);

  useEffect(() => {
    load(visible.filter((item) => !requested.current.has(item.id)));
  }, [visible, load]);

  const failed = visible.filter((item) => summaries[item.id]?.failed);
  return { summaries, hasError: failed.length > 0, retry: () => load(failed) };
}
