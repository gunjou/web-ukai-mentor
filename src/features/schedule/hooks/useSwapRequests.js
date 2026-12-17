import { useCallback, useEffect, useRef, useState } from "react";

import { getScheduleSwaps } from "../services/swapService";

export const PAGE_SIZE = 20;

// view: { type, status, page }. Objek baru = muat ulang, walau isinya sama.
export default function useSwapRequests(view) {
  // { view, list, total }
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const latest = useRef(0);

  const load = useCallback(async () => {
    const request = ++latest.current;
    setError("");
    try {
      const { data, meta } = await getScheduleSwaps({
        tipe: view.type,
        status: view.status,
        page: view.page,
        per_page: PAGE_SIZE,
      });
      if (request !== latest.current) return;
      setResult({ view, list: data ?? [], total: meta?.total ?? data?.length ?? 0 });
    } catch (err) {
      if (request === latest.current) {
        setError(`Permintaan gagal dimuat. ${err.message}`);
      }
    }
  }, [view]);

  useEffect(() => {
    load();
    window.addEventListener("focus", load);
    return () => window.removeEventListener("focus", load);
  }, [load]);

  const ready = result?.view === view;
  return {
    requests: ready ? result.list : [],
    total: ready ? result.total : 0,
    loading: !ready && !error,
    ready,
    error,
    reload: load,
  };
}
