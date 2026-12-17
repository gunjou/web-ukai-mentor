import { formatGroupSlot } from "../utils/swap";

// Satu kandidat tukar; span, supaya boleh di dalam label
export default function SwapGroup({ group }) {
  const topics = [...new Set(group.jadwal.map((item) => item.topik).filter(Boolean))];

  return (
    <span className="block min-w-0 text-sm">
      <span className="block font-bold tabular-nums">{formatGroupSlot(group)}</span>
      <span className="block font-semibold">{group.nama_mentor}</span>
      <span className="block break-words text-[13px] text-fg-muted">
        {topics.join(", ") || "Topik belum diisi"}
      </span>
    </span>
  );
}
