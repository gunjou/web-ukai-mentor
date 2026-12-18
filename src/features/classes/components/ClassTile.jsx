import { Link } from "react-router-dom";

import { formatClock } from "../../../shared/lib/session";
import { formatDate } from "../../../shared/lib/week";
import Badge from "../../../shared/ui/Badge";
import Skeleton from "../../../shared/ui/Skeleton";
import { getRateTone, LOW_RATE } from "../utils/classes";

function NextSession({ next }) {
  if (!next) {
    return <p className="text-[13px] text-fg-muted">Tidak ada sesi mendatang.</p>;
  }

  const day = new Date(next.tanggal_efektif);
  return (
    <div className="flex items-center gap-3">
      <time
        dateTime={next.tanggal_efektif}
        className="grid h-14 w-14 shrink-0 place-content-center rounded-[10px] border border-line bg-card text-center text-[11px] font-semibold leading-tight text-fg-muted"
      >
        <span className="block text-xl font-extrabold leading-none tabular-nums text-fg">
          {formatDate(day, { day: "numeric" })}
        </span>
        {formatDate(day, { month: "short" })}
      </time>
      <p className="min-w-0 text-[13px] text-fg-muted">
        Sesi Anda berikutnya
        <span className="block text-sm font-semibold tabular-nums text-fg">
          {formatDate(day, { weekday: "long" })}, {formatClock(next.waktu_mulai_efektif)}–
          {formatClock(next.waktu_selesai_efektif)}
        </span>
        {next.type_pertemuan === "ONLINE" ? "Online" : "Offline"}
      </p>
    </div>
  );
}

// Semua sesi kelompok, termasuk yang diajar mentor lain. rate null = belum ada sesi terlaksana.
function GroupRate({ rate, ranked }) {
  if (rate === null) {
    return <p className="mt-1 text-[13px] text-fg-muted">Belum ada sesi terlaksana</p>;
  }

  const low = ranked.filter((row) => row.tone === "danger").length;
  return (
    low > 0 && (
      <p className="mt-1 text-[13px] tabular-nums text-danger-text">
        {low} peserta di bawah {LOW_RATE}%
      </p>
    )
  );
}

// sessions null = jadwal gagal dimuat
export default function ClassTile({ item, summary, sessions }) {
  const own = sessions?.[item.id];

  return (
    <li className="relative flex flex-col gap-4 rounded-2xl border border-transparent bg-surface p-4 hover:border-accent">
      <div>
        <h3 className="break-words text-sm font-bold">
          <Link
            to={`/classes/${item.id}`}
            className="after:absolute after:inset-0 after:rounded-2xl"
          >
            {item.name}
          </Link>
        </h3>
        {item.batch && <p className="text-[13px] text-fg-muted">{item.batch}</p>}
      </div>
      {summary ? (
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2 text-[13px] text-fg-muted">
            {summary.failed ? (
              <p>Jumlah peserta gagal dimuat</p>
            ) : (
              <p>
                <span className="text-2xl font-extrabold leading-none tabular-nums text-fg">
                  {summary.total}
                </span>{" "}
                peserta
              </p>
            )}
            {summary.rate != null && (
              <p>
                <Badge tone={getRateTone(summary.rate)}>{summary.rate}%</Badge> hadir
              </p>
            )}
          </div>
          {item.type === "group" && !summary.failed && <GroupRate {...summary} />}
        </div>
      ) : (
        <Skeleton className="h-6 w-24" />
      )}
      {sessions && (
        <div className="mt-auto border-t border-line pt-4">
          <NextSession next={own?.next} />
          {own && (
            <p className="mt-3 text-[13px] tabular-nums text-fg-muted">
              {own.past} dari {own.total} sesi Anda sudah lewat
            </p>
          )}
        </div>
      )}
    </li>
  );
}
