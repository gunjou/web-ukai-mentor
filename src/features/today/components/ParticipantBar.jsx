import { cn } from "../../../utils/cn";

const STATUSES = [
  { key: "HADIR", label: "Hadir", color: "bg-success" },
  { key: "IZIN", label: "Izin", color: "bg-warning" },
  { key: "SAKIT", label: "Sakit", color: "bg-info" },
  { key: "ALPHA", label: "Alpha", color: "bg-danger" },
  { key: "BELUM", label: "Belum dicatat", color: "bg-line" },
];

export default function ParticipantBar({ counts }) {
  return (
    <>
      <div aria-hidden="true" className="flex h-3 gap-0.5">
        {STATUSES.filter(({ key }) => counts[key] > 0).map(({ key, color }) => (
          <span
            key={key}
            style={{ flexGrow: counts[key] }}
            className={cn("basis-0 first:rounded-l-full last:rounded-r-full", color)}
          />
        ))}
      </div>
      <dl className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm">
        {STATUSES.map(({ key, label, color }) => (
          <div key={key} className="flex items-center gap-2">
            <span
              aria-hidden="true"
              className={cn("h-2.5 w-2.5 rounded-full", color)}
            />
            <dt className="text-fg-muted">{label}</dt>
            <dd className="font-bold tabular-nums">{counts[key]}</dd>
          </div>
        ))}
      </dl>
    </>
  );
}
