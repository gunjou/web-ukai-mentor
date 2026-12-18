import { CaretRightIcon } from "@phosphor-icons/react";
import { Link } from "react-router-dom";

import Badge from "../../../shared/ui/Badge";
import Skeleton from "../../../shared/ui/Skeleton";
import { cn } from "../../../shared/lib/cn";
import { HOMEROOM_TABS, LOW_RATE } from "../utils/classes";
import RateRing from "./RateRing";

const MAX_NAMES = 3;
const LEVELS = [
  { tone: "success", label: "80% ke atas", color: "bg-success" },
  { tone: "warning", label: `Antara ${LOW_RATE}–80%`, color: "bg-warning" },
  { tone: "danger", label: `Di bawah ${LOW_RATE}%`, color: "bg-danger" },
  { tone: null, label: "Belum punya sesi", color: "bg-line" },
];

function Levels({ ranked }) {
  return (
    <dl className="space-y-1 text-[13px]">
      {LEVELS.map(({ tone, label, color }) => {
        const count = ranked.filter((row) => row.tone === tone).length;
        // Sebaran selalu tiga tingkat; "belum punya sesi" hanya bila ada
        if (tone === null && count === 0) return null;

        return (
          <div key={label} className="flex items-center gap-2">
            <span
              aria-hidden="true"
              className={cn("h-2 w-2 shrink-0 rounded-full", color)}
            />
            <dt className="text-fg-muted">{label}</dt>
            <dd className="font-bold tabular-nums">{count}</dd>
          </div>
        );
      })}
    </dl>
  );
}

function Attention({ ranked }) {
  const low = ranked.filter((row) => row.tone === "danger");

  return (
    <div className="border-t border-line pt-4 text-[13px] lg:w-72 lg:border-l lg:border-t-0 lg:pl-6 lg:pt-0">
      <h3 className="font-bold">Perlu perhatian</h3>
      {low.length === 0 ? (
        <p className="mt-1 text-fg-muted">
          Tidak ada peserta di bawah {LOW_RATE}%.
        </p>
      ) : (
        <ul className="mt-1 space-y-1">
          {low.slice(0, MAX_NAMES).map((row) => (
            <li key={row.id_peserta} className="flex justify-between gap-4">
              <span className="min-w-0 truncate text-fg-muted">{row.nama || "-"}</span>
              <b className="shrink-0 tabular-nums text-danger-text">
                {row.persentase_hadir}%
              </b>
            </li>
          ))}
          {low.length > MAX_NAMES && (
            <li className="text-fg-muted">dan {low.length - MAX_NAMES} lainnya</li>
          )}
        </ul>
      )}
    </div>
  );
}

function getNote(summary, batch) {
  if (summary.failed) return "Kehadiran gagal dimuat.";
  if (summary.rate === null) {
    return `${summary.total} peserta. Kehadiran tampil setelah sesi pertama terlaksana.`;
  }
  return [`${summary.total} peserta`, batch].filter(Boolean).join(" · ");
}

export default function HomeroomCard({ item, summary }) {
  const hasRate = summary?.rate != null;

  return (
    <article className="relative rounded-2xl border border-line bg-card p-5 hover:border-accent">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:gap-6">
        <div className="flex min-w-0 flex-1 items-center gap-5">
          {!summary && <Skeleton className="h-24 w-24 shrink-0 rounded-full" />}
          {hasRate && <RateRing rate={summary.rate} />}
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 pr-6 lg:pr-0">
              <h2 className="min-w-0 break-words text-base font-bold">
                {/* Seluruh kartu bisa ditekan */}
                <Link
                  to={`/classes/${item.id}`}
                  className="after:absolute after:inset-0 after:rounded-2xl"
                >
                  {item.name}
                </Link>
              </h2>
              <Badge>Wali kelas</Badge>
            </div>
            {summary ? (
              <p className="mt-0.5 text-[13px] tabular-nums text-fg-muted">
                {getNote(summary, item.batch)}
              </p>
            ) : (
              <Skeleton className="mt-2 h-4 w-24" />
            )}
            {hasRate && (
              <div className="mt-2">
                <Levels ranked={summary.ranked} />
              </div>
            )}
          </div>
        </div>
        {hasRate && <Attention ranked={summary.ranked} />}
        <CaretRightIcon
          size={16}
          aria-hidden="true"
          className="absolute right-5 top-6 shrink-0 text-fg-subtle lg:static"
        />
      </div>
      {/* z-10: di atas tautan yang menutupi seluruh kartu */}
      <nav
        aria-label={`Data ${item.name}`}
        className="relative z-10 mt-4 flex flex-wrap gap-2 border-t border-line pt-4"
      >
        {HOMEROOM_TABS.map(({ value, label }) => (
          <Link
            key={value}
            to={`/classes/${item.id}?tab=${value}`}
            className="inline-flex h-10 items-center gap-1.5 rounded-full border border-line px-4 text-[13px] font-medium hover:border-accent hover:bg-accent-50"
          >
            {label}
            <CaretRightIcon size={12} aria-hidden="true" />
          </Link>
        ))}
      </nav>
    </article>
  );
}
