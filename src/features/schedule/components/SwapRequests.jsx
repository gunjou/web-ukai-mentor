import Alert from "../../../shared/ui/Alert";
import Button from "../../../shared/ui/Button";
import EmptyState from "../../../shared/ui/EmptyState";
import FilterSelect from "../../../shared/ui/FilterSelect";
import Pagination from "../../../shared/ui/Pagination";
import Segmented from "../../../shared/ui/Segmented";
import Skeleton from "../../../shared/ui/Skeleton";
import { cn } from "../../../shared/lib/cn";
import useSwapRequests, { PAGE_SIZE } from "../hooks/useSwapRequests";
import { SWAP_STATUS } from "../utils/swap";
import SwapFocus, { FOCUS_PANEL, SwapFocusSkeleton } from "./SwapFocus";
import SwapQueue from "./SwapQueue";

const TYPES = [
  { value: "masuk", label: "Masuk" },
  { value: "keluar", label: "Terkirim" },
  { value: "semua", label: "Semua" },
];
const STATUS_OPTIONS = Object.entries(SWAP_STATUS).map(([value, { label }]) => ({
  value,
  label,
}));

// requestId null = permintaan pertama yang masih menunggu, kalau ada.
export default function SwapRequests({ view, onViewChange, requestId, onSelect }) {
  const { requests, total, loading, ready, error, reload } = useSwapRequests(view);
  const first = requests.find((item) => item.status === "PENDING") ?? requests[0];
  const selectedId = requestId ?? (first ? String(first.id_request) : null);
  const change = (changes) => onViewChange({ ...view, page: 1, ...changes });

  const isEmpty = ready && requests.length === 0;

  // Kerangka dan ukurannya sama untuk semua hasil filter; hanya isinya yang berganti
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-4 lg:grid-cols-[minmax(0,1fr)_320px] lg:gap-6">
      <section
        aria-labelledby="swap-list"
        className="flex flex-col overflow-hidden rounded-2xl border border-line bg-card lg:sticky lg:top-4 lg:col-start-2 lg:row-start-1 lg:h-[500px]"
      >
        <h2 id="swap-list" className="px-5 pt-4 text-base font-bold tabular-nums">
          {ready ? `${total} permintaan` : "Permintaan"}
        </h2>
        <div className="flex flex-col items-start gap-2 px-5 pb-4 pt-3 sm:flex-row lg:flex-col">
          <Segmented
            label="Arah permintaan"
            options={TYPES}
            value={view.type}
            onChange={(type) => change({ type })}
          />
          <FilterSelect
            label="Status"
            allLabel="Semua status"
            options={STATUS_OPTIONS}
            value={view.status}
            onChange={(status) => change({ status })}
          />
        </div>

        {error && (
          <div className="border-t border-line p-5">
            <Alert
              action={
                <Button variant="secondary" size="sm" onClick={reload}>
                  Coba Lagi
                </Button>
              }
            >
              {error}
            </Alert>
          </div>
        )}
        {loading && (
          <div
            role="status"
            aria-label="Memuat daftar"
            className="h-[104px] space-y-2 border-t border-line px-5 py-3.5"
          >
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-4 w-44" />
            <Skeleton className="h-4 w-32" />
          </div>
        )}
        {isEmpty && (
          <p className="flex h-[104px] items-center border-t border-line px-5 text-sm text-fg-muted">
            Belum ada yang bisa ditampilkan.
          </p>
        )}
        {requests.length > 0 && (
          <SwapQueue
            requests={requests}
            selectedId={selectedId}
            showDirection={view.type === "semua"}
            onSelect={onSelect}
          />
        )}
        {total > PAGE_SIZE && (
          <div className="border-t border-line px-5 py-3">
            <Pagination
              page={view.page}
              pageSize={PAGE_SIZE}
              total={total}
              onChange={(page) => change({ page })}
            />
          </div>
        )}
      </section>

      {selectedId ? (
        <SwapFocus
          key={selectedId}
          requestId={selectedId}
          onChanged={() => {
            // Tetap di sini walau permintaan ini keluar dari daftar yang difilter
            onSelect(selectedId);
            reload();
          }}
        />
      ) : loading ? (
        <SwapFocusSkeleton />
      ) : (
        <div className={cn(FOCUS_PANEL, "justify-center")}>
          {isEmpty ? (
            <EmptyState
              title={view.status ? "Tidak ada yang cocok" : "Tidak ada permintaan"}
              description={
                view.status
                  ? `Tidak ada permintaan berstatus ${SWAP_STATUS[view.status].label.toLowerCase()} di daftar ini.`
                  : view.type === "masuk"
                  ? "Permintaan tukar atau pindah dari mentor lain akan muncul di sini."
                  : "Tekan Ajukan untuk menukar atau memindahkan jadwal Anda."
              }
              action={
                view.status && (
                  <Button variant="secondary" onClick={() => change({ status: "" })}>
                    Tampilkan Semua Status
                  </Button>
                )
              }
            />
          ) : (
            <EmptyState
              title="Daftar belum dimuat"
              description="Tekan Coba Lagi pada daftar permintaan."
            />
          )}
        </div>
      )}
    </div>
  );
}
