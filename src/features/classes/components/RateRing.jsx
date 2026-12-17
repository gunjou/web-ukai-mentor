import { getRateTone } from "../utils/classes";

const COLORS = { success: "text-success", warning: "text-warning", danger: "text-danger" };
const RADIUS = 42;
const LENGTH = 2 * Math.PI * RADIUS;

export default function RateRing({ rate }) {
  return (
    <div className="relative h-24 w-24 shrink-0">
      <svg viewBox="0 0 96 96" aria-hidden="true" className="h-full w-full -rotate-90">
        <circle
          cx="48"
          cy="48"
          r={RADIUS}
          fill="none"
          stroke="currentColor"
          strokeWidth="8"
          className="text-line"
        />
        {/* Ujung bulat tetap tergambar pada 0%, jadi dilewati */}
        {rate > 0 && (
          <circle
            cx="48"
            cy="48"
            r={RADIUS}
            fill="none"
            stroke="currentColor"
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={`${(rate / 100) * LENGTH} ${LENGTH}`}
            className={COLORS[getRateTone(rate)]}
          />
        )}
      </svg>
      <p className="absolute inset-0 grid place-content-center text-center text-[11px] leading-tight text-fg-muted">
        <b className="block text-base font-extrabold tabular-nums text-fg">{rate}%</b>
        hadir
      </p>
    </div>
  );
}
