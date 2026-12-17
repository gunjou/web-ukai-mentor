import { useState } from "react";

import Alert from "../../../shared/ui/Alert";
import Button from "../../../shared/ui/Button";
import ConfirmDialog from "../../../shared/ui/ConfirmDialog";
import EmptyState from "../../../shared/ui/EmptyState";
import FilterSelect from "../../../shared/ui/FilterSelect";
import SearchInput from "../../../shared/ui/SearchInput";
import Segmented from "../../../shared/ui/Segmented";
import { getRoster } from "../utils/session";
import ParticipantRow from "./ParticipantRow";

const PAGE_SIZE = 20;

export default function ParticipantRoster({ session, onSave, onRetry }) {
  const [search, setSearch] = useState("");
  const [classId, setClassId] = useState("");
  const [view, setView] = useState("all");
  const [limit, setLimit] = useState(PAGE_SIZE);
  const [removing, setRemoving] = useState(null);
  const [busy, setBusy] = useState(false);

  const { participants, failed } = getRoster(session);
  if (participants.length === 0 && failed.length === 0) return null;

  const classes = [
    ...new Map(participants.map((item) => [item.id_jadwal, item.className])),
  ].map(([id, label]) => ({ value: String(id), label }));
  const keyword = search.trim().toLowerCase();
  const visible = participants.filter(
    (item) =>
      (view === "all" || !item.sudah_absen) &&
      (!classId || String(item.id_jadwal) === classId) &&
      item.nama.toLowerCase().includes(keyword),
  );
  const unrecorded = participants.filter((item) => !item.sudah_absen).length;

  async function confirmRemove() {
    setBusy(true);
    await onSave(removing, null);
    setBusy(false);
    setRemoving(null);
  }

  return (
    <section
      aria-labelledby="roster"
      className="rounded-2xl border border-line bg-card"
    >
      <div className="space-y-3 px-5 pt-5 md:px-6">
        <h2 id="roster" className="text-base font-bold">
          Catat kehadiran peserta
        </h2>
        {failed.length > 0 && (
          <Alert
            action={
              <Button variant="secondary" size="sm" onClick={onRetry}>
                Coba Lagi
              </Button>
            }
          >
            Daftar peserta {failed.join(", ")} gagal dimuat.
          </Alert>
        )}
      </div>
      {/* Tetap terlihat saat daftar digulir */}
      <div className="sticky top-0 z-10 flex flex-wrap gap-2 rounded-t-2xl bg-card px-5 py-3 md:px-6">
        <SearchInput
          label="Cari nama peserta"
          className="sm:flex-1"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
        {classes.length > 1 && (
          <div className="flex min-w-0 flex-1 basis-36 sm:flex-none">
            <FilterSelect
              label="Kelas"
              allLabel="Semua kelas"
              options={classes}
              value={classId}
              onChange={setClassId}
            />
          </div>
        )}
        <Segmented
          label="Tampilkan peserta"
          options={[
            { value: "all", label: "Semua" },
            { value: "unrecorded", label: `Belum (${unrecorded})` },
          ]}
          value={view}
          onChange={setView}
        />
      </div>

      {visible.length > 0 ? (
        <ul>
          {visible.slice(0, limit).map((item) => (
            <ParticipantRow
              key={`${item.id_jadwal}-${item.id_peserta}`}
              participant={item}
              showClass={classes.length > 1}
              onSave={onSave}
              onRemove={setRemoving}
            />
          ))}
        </ul>
      ) : (
        participants.length > 0 && (
          <div className="border-t border-line">
            {unrecorded === 0 && view === "unrecorded" ? (
              <EmptyState
                title="Semua peserta sudah dicatat"
                description="Pilih Semua untuk melihat atau mengubah catatannya."
              />
            ) : (
              <EmptyState
                title="Peserta tidak ditemukan"
                description="Coba nama lain atau ubah filternya."
              />
            )}
          </div>
        )
      )}

      {visible.length > limit && (
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line px-5 py-3 md:px-6">
          <p className="text-[13px] tabular-nums text-fg-muted">
            {limit} dari {visible.length} peserta
          </p>
          <Button
            variant="secondary"
            onClick={() => setLimit(limit + PAGE_SIZE)}
          >
            Tampilkan Lagi
          </Button>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(removing)}
        danger
        busy={busy}
        title="Hapus catatan kehadiran?"
        description={
          removing &&
          `${removing.nama} kembali menjadi belum dicatat.${
            removing.check_in_at ? " Data check-in peserta ikut terhapus." : ""
          }`
        }
        confirmLabel="Hapus"
        onClose={() => setRemoving(null)}
        onConfirm={confirmRemove}
      />
    </section>
  );
}
