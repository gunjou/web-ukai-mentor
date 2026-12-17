import { useCallback, useEffect, useState } from "react";
import { BellIcon } from "@phosphor-icons/react";
import { Link } from "react-router-dom";

import { getScheduleSwaps } from "../../features/schedule/services/swapService";
import Alert from "../../shared/ui/Alert";
import Button from "../../shared/ui/Button";
import EmptyState from "../../shared/ui/EmptyState";
import Popover from "../../shared/ui/Popover";
import Skeleton from "../../shared/ui/Skeleton";
import { formatScheduleDate, formatTime } from "../../utils/schedule";

const REFRESH_MS = 60000;

function RequestItem({ request, onSelect }) {
  return (
    <Link
      to={`/schedule-swaps?request=${encodeURIComponent(request.id_request)}`}
      onClick={onSelect}
      className="block px-5 py-3 text-sm hover:bg-surface focus-visible:!outline-offset-[-2px]"
    >
      <span className="font-bold">{request.mentor_pengaju?.nama || "Mentor"}</span>{" "}
      mengajukan {request.jenis === "PINDAH" ? "pindah" : "tukar"} jadwal
      <span className="mt-0.5 block text-[13px] tabular-nums text-fg-subtle">
        {formatScheduleDate(request.grup_asal?.tanggal)},{" "}
        {formatTime(request.grup_asal?.waktu_mulai)} WIB
      </span>
      {request.alasan && (
        <span className="mt-1 line-clamp-2 text-[13px] text-fg-muted">
          {request.alasan}
        </span>
      )}
    </Link>
  );
}

// Request tukar/pindah masuk yang menunggu: 5 teratas dan jumlah totalnya.
export default function NotificationMenu() {
  const [requests, setRequests] = useState([]);
  const [count, setCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      setError("");
      const response = await getScheduleSwaps({
        tipe: "masuk",
        status: "PENDING",
        page: 1,
        per_page: 5,
      });
      const result = response?.data ?? response;
      const list = Array.isArray(result) ? result : [];

      setRequests(list);
      setCount(
        Number(response?.meta?.total ?? result?.meta?.total ?? list.length)
      );
    } catch (loadError) {
      console.error("Gagal memuat notifikasi:", loadError);
      setError(loadError.message || "Notifikasi gagal dimuat.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
    const timer = setInterval(load, REFRESH_MS);

    window.addEventListener("focus", load);
    return () => {
      clearInterval(timer);
      window.removeEventListener("focus", load);
    };
  }, [load]);

  function renderContent(close) {
    if (requests.length > 0) {
      return (
        <div className="max-h-80 divide-y divide-line overflow-y-auto">
          {requests.map((request) => (
            <RequestItem
              key={request.id_request}
              request={request}
              onSelect={close}
            />
          ))}
        </div>
      );
    }

    if (loading) {
      return (
        <div role="status" aria-label="Memuat notifikasi" className="space-y-3 p-5">
          <Skeleton className="h-5 w-full" />
          <Skeleton className="h-4 w-40" />
        </div>
      );
    }

    if (error) {
      return (
        <div className="p-4">
          <Alert
            action={
              <Button variant="secondary" size="sm" onClick={load}>
                Coba Lagi
              </Button>
            }
          >
            {error}
          </Alert>
        </div>
      );
    }

    return (
      <EmptyState
        title="Tidak ada permintaan baru"
        description="Permintaan tukar atau pindah jadwal dari mentor lain muncul di sini."
      />
    );
  }

  return (
    <Popover
      label={
        count > 0 ? `${count} permintaan jadwal menunggu` : "Notifikasi"
      }
      onOpen={load}
      panelClassName="w-[22rem]"
      trigger={
        <>
          <BellIcon size={18} aria-hidden="true" />
          {count > 0 && (
            <span className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full border-2 border-brand bg-accent px-1 text-[11px] font-bold leading-none tabular-nums text-ink">
              {count > 99 ? "99+" : count}
            </span>
          )}
        </>
      }
    >
      {(close) => (
        <>
          <h2 className="border-b border-line px-5 py-4 text-base font-bold">
            Permintaan menunggu
          </h2>
          {renderContent(close)}
          <Link
            to="/schedule-swaps"
            onClick={close}
            className="block border-t border-line px-5 py-3 text-center text-sm font-semibold hover:bg-surface focus-visible:!outline-offset-[-2px]"
          >
            Lihat semua
          </Link>
        </>
      )}
    </Popover>
  );
}
