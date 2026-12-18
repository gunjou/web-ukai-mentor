import { useEffect, useRef } from "react";

import { formatDate } from "../../../shared/lib/week";
import Badge from "../../../shared/ui/Badge";
import { cn } from "../../../shared/lib/cn";
import { SWAP_STATUS, formatDeadline, getSides } from "../utils/swap";

const formatDay = (group) =>
  formatDate(new Date(group.tanggal), { day: "numeric", month: "short" });

// showDirection: daftar campuran masuk & terkirim perlu menyebut arahnya.
// Di bawah 1024px berupa baris yang digeser ke samping, di atasnya daftar ke bawah.
export default function SwapQueue({ requests, selectedId, showDirection, onSelect }) {
  const listRef = useRef(null);

  // Yang terpilih tidak tersembunyi di luar layar HP
  useEffect(() => {
    const list = listRef.current;
    const item = list.querySelector('[aria-pressed="true"]')?.parentElement;
    if (item) list.scrollLeft = item.offsetLeft - (list.clientWidth - item.offsetWidth) / 2;
  }, [selectedId, requests]);

  return (
    <ul
      ref={listRef}
      className="relative flex h-[104px] divide-x divide-line overflow-x-auto overflow-y-hidden border-t border-line lg:block lg:h-auto lg:min-h-0 lg:flex-1 lg:divide-x-0 lg:divide-y lg:overflow-y-auto"
    >
      {requests.map((request) => {
        const id = String(request.id_request);
        const selected = id === selectedId;
        const incoming = request.arah === "masuk";
        const pending = request.status === "PENDING";
        const status = SWAP_STATUS[request.status];
        const { current, replacement } = getSides(request);

        return (
          <li key={id} className="min-w-[312px] flex-1 lg:min-w-0">
            <button
              type="button"
              aria-pressed={selected}
              onClick={() => onSelect(id)}
              className={cn(
                "block h-full w-full px-5 py-3.5 text-left focus-visible:!outline-offset-[-4px]",
                selected ? "bg-accent-50" : "hover:bg-surface"
              )}
            >
              <span
                className={cn(
                  "block truncate text-sm",
                  selected || pending ? "font-bold" : "font-medium"
                )}
              >
                {showDirection && (incoming ? "Dari " : "Kepada ")}
                {(incoming ? request.mentor_pengaju : request.mentor_tujuan).nama}
              </span>
              <span className="mt-1 flex items-center justify-between gap-3 text-[13px]">
                <span className="min-w-0 truncate tabular-nums">
                  {request.jenis === "PINDAH"
                    ? `Pindah jadwal ${formatDay(current)}`
                    : `Tukar ${formatDay(current)} dengan ${formatDay(replacement)}`}
                </span>
                <Badge tone={status?.tone}>{status?.label ?? request.status}</Badge>
              </span>
              {pending && (
                <span className="block truncate text-[13px] tabular-nums text-fg-muted">
                  {incoming ? "Jawab sebelum" : "Menunggu sampai"}{" "}
                  {formatDeadline(request, { short: true })}
                </span>
              )}
            </button>
          </li>
        );
      })}
    </ul>
  );
}
