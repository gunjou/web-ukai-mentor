import { useState } from "react";
import { PlusIcon, TrashIcon } from "@phosphor-icons/react";

import { useToast } from "../../../context/ToastContext";
import Alert from "../../../shared/ui/Alert";
import Button from "../../../shared/ui/Button";
import ConfirmDialog from "../../../shared/ui/ConfirmDialog";
import IconButton from "../../../shared/ui/IconButton";
import Skeleton from "../../../shared/ui/Skeleton";
import { cn } from "../../../utils/cn";
import { useAuth } from "../../auth/context/AuthContext";
import useMaterials from "../hooks/useMaterials";
import { getDefaultTitle, isWebLink } from "../utils/material";
import MaterialFormModal from "./MaterialFormModal";

function describe(item, totalClasses) {
  const type = item.tipe_materi === "video" ? "Video" : "Dokumen";
  return item.jumlah_jadwal < totalClasses
    ? `${type}, ${item.jumlah_jadwal} dari ${totalClasses} kelas`
    : type;
}

function Title({ item, className }) {
  return isWebLink(item.url_file) ? (
    <a
      href={item.url_file}
      target="_blank"
      rel="noopener noreferrer"
      className={cn("font-semibold underline underline-offset-2", className)}
    >
      {item.judul}
    </a>
  ) : (
    <span className={cn("font-semibold", className)}>{item.judul}</span>
  );
}

/*
 * Daftar dan tambah materi satu sesi milik mentor; dipakai di detail Jadwal dan Hari Ini.
 * Mentor hanya bisa menghapus materinya sendiri. onStart: mentor mulai mengisi form.
 * compact: berjudul, dan materinya satu baris; selebihnya dibuka lewat "+N lainnya".
 */
export default function SessionMaterials({
  session,
  compact = false,
  onStart,
  onChanged,
}) {
  const toast = useToast();
  const { user } = useAuth();
  const { items, failed, reload, add, remove } = useMaterials(session, onChanged);
  const [expanded, setExpanded] = useState(false);
  const [adding, setAdding] = useState(false);
  const [removing, setRemoving] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function save(material) {
    await add(material);
    setAdding(false);
    toast.success("Materi ditambahkan.");
  }

  function closeRemove() {
    setRemoving(null);
    setError("");
  }

  async function confirmRemove() {
    setBusy(true);
    setError("");
    try {
      await remove(removing);
      setRemoving(null);
      toast.success("Materi dihapus.");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  const total = items?.length ?? 0;
  const oneLine = compact && !expanded;

  const removeButton = (item) =>
    String(item.id_owner) === String(user?.id_user) && (
      <IconButton
        danger
        label={`Hapus ${item.judul}`}
        icon={TrashIcon}
        onClick={() => setRemoving(item)}
      />
    );

  return (
    <div
      className={cn(
        "flex flex-wrap items-start justify-between gap-x-4",
        compact ? "gap-y-2" : "gap-y-3"
      )}
    >
      {compact && <h3 className="text-base font-bold leading-8">Materi</h3>}
      <div
        className={cn(
          "min-w-0 text-sm",
          // HP: judul dan tombol sebaris, isinya di bawah
          compact
            ? "order-last basis-full leading-8 sm:order-none sm:flex-1 sm:basis-0"
            : "flex-1 basis-56 leading-6"
        )}
      >
        {failed && (
          <Alert
            action={
              <Button variant="secondary" size="sm" onClick={reload}>
                Coba Lagi
              </Button>
            }
          >
            Materi gagal dimuat.
          </Alert>
        )}
        {!failed && !items && <Skeleton className="h-6 w-48 max-w-full" />}
        {!failed && items?.length === 0 && (
          <p className="text-fg-muted">Belum ada materi.</p>
        )}
        {!failed && total > 0 && oneLine && (
          <div className="flex items-center gap-3">
            <Title item={items[0]} className="truncate" />
            {total === 1 ? (
              <>
                <span className="shrink-0 text-[13px] text-fg-muted">
                  {describe(items[0], session.classes.length)}
                </span>
                {removeButton(items[0])}
              </>
            ) : (
              <button
                type="button"
                aria-expanded={false}
                onClick={() => setExpanded(true)}
                className="shrink-0 text-[13px] font-bold underline underline-offset-2"
              >
                +{total - 1} lainnya
              </button>
            )}
          </div>
        )}
        {!failed && total > 0 && !oneLine && (
          <ul className="space-y-2 leading-6">
            {items.map((item) => (
              <li key={item.id_materi} className="flex items-start gap-3">
                <div className="min-w-0 flex-1 break-words">
                  <Title item={item} />
                  <span className="block text-[13px] leading-5 text-fg-muted">
                    {describe(item, session.classes.length)}
                  </span>
                </div>
                {removeButton(item)}
              </li>
            ))}
          </ul>
        )}
        {compact && expanded && total > 1 && (
          <button
            type="button"
            aria-expanded
            onClick={() => setExpanded(false)}
            className="text-[13px] font-bold underline underline-offset-2"
          >
            Ringkas
          </button>
        )}
      </div>
      <Button
        variant="secondary"
        size="sm"
        icon={PlusIcon}
        onClick={() => {
          onStart?.();
          setAdding(true);
        }}
      >
        Tambah Materi
      </Button>

      {adding && (
        <MaterialFormModal
          session={session}
          defaultTitle={getDefaultTitle(session, user?.nickname || user?.nama)}
          onClose={() => setAdding(false)}
          onSave={save}
        />
      )}
      <ConfirmDialog
        open={Boolean(removing)}
        danger
        busy={busy}
        title="Hapus materi ini?"
        description={
          removing &&
          `"${removing.judul}" akan hilang dari semua jadwal yang melampirkannya.`
        }
        confirmLabel="Hapus"
        onClose={closeRemove}
        onConfirm={confirmRemove}
      >
        {error && <Alert>{error}</Alert>}
      </ConfirmDialog>
    </div>
  );
}
