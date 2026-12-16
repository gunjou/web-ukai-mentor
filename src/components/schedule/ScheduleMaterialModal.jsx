import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ArrowLeftIcon,
  ArrowSquareOutIcon,
  FileTextIcon,
  LinkSimpleIcon,
  PaperclipIcon,
  PlusIcon,
  TrashIcon,
  UsersIcon,
  VideoCameraIcon,
} from "@phosphor-icons/react";

import Button from "../ui/Button";
import Input from "../ui/Input";
import Modal from "../ui/Modal";
import { useToast } from "../../context/ToastContext";
import { formatScheduleDate, formatTime } from "../../utils/schedule";
import {
  buatMateriLampiran,
  getLampiranGroup,
  hapusMateriLampiran,
} from "../../services/jadwalMateriService";
import { getBoosterName } from "../../utils/target";

/*
 * ==========================================
 * MODAL LAMPIRAN MATERI (per group jadwal)
 * - Mentor membuat materi sendiri -> otomatis terlampir ke semua kelas di group.
 * - Mentor hanya bisa menghapus materi miliknya; lampiran dari admin hanya dilihat.
 * ==========================================
 */

const BULAN = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "Mei",
  "Jun",
  "Jul",
  "Agu",
  "Sep",
  "Okt",
  "Nov",
  "Des",
];

// Format sama seperti judul materi admin: "dd Mon yy_nama-mentor_topik"
function buildJudulOtomatis(group, mentorName) {
  const [y, m, d] = String(group?.tanggal || "")
    .slice(0, 10)
    .split("-");
  const tanggal =
    y && m && d ? `${d} ${BULAN[Number(m) - 1]} ${y.slice(2)}` : "";
  const topik =
    group?.classes?.find((item) => item.topik)?.topik || "Materi Offline";
  return [tanggal, mentorName, topik].filter(Boolean).join("_");
}

const FORM_AWAL = {
  modeJudul: "otomatis",
  judul: "",
  tipe_materi: "document",
  url_file: "",
  is_downloadable: false,
};

const isHttpUrl = (url) => /^https?:\/\//.test(String(url || "").trim());

export default function ScheduleMaterialModal({
  open,
  group,
  onClose,
  currentUser,
  onChanged,
}) {
  const { success, error: toastError } = useToast();

  const classes = useMemo(
    () => (Array.isArray(group?.classes) ? group.classes : []),
    [group],
  );
  const idJadwal = useMemo(
    () => classes.map((item) => item.id_jadwal).filter(Boolean),
    [classes],
  );
  const judulOtomatis = useMemo(
    () => buildJudulOtomatis(group, currentUser?.nickname || currentUser?.nama),
    [group, currentUser],
  );

  const [lampiran, setLampiran] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(FORM_AWAL);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const loadLampiran = useCallback(async () => {
    if (idJadwal.length === 0) return;
    setLoading(true);
    setLoadError("");
    try {
      setLampiran(await getLampiranGroup(idJadwal));
    } catch (err) {
      setLoadError(err.message || "Gagal mengambil lampiran materi.");
    } finally {
      setLoading(false);
    }
  }, [idJadwal]);

  useEffect(() => {
    if (!open) return;
    setForm(FORM_AWAL);
    setShowForm(false);
    loadLampiran();
  }, [open, loadLampiran]);

  const setField = (name, value) =>
    setForm((prev) => ({ ...prev, [name]: value }));
  const judulFinal = (
    form.modeJudul === "otomatis" ? judulOtomatis : form.judul
  ).trim();
  const isMine = (item) =>
    String(item.id_owner) === String(currentUser?.id_user);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!judulFinal) return toastError("Judul materi wajib diisi.");
    if (!isHttpUrl(form.url_file)) {
      return toastError("Link materi harus diawali http:// atau https://");
    }

    setSaving(true);
    try {
      const res = await buatMateriLampiran(idJadwal, {
        judul: judulFinal,
        tipe_materi: form.tipe_materi,
        url_file: form.url_file.trim(),
        is_downloadable: form.is_downloadable ? 1 : 0,
      });
      success(res?.message || "Materi berhasil dibuat dan dilampirkan.");
      setForm(FORM_AWAL);
      setShowForm(false);
      loadLampiran();
      onChanged?.();
    } catch (err) {
      toastError(err.message || "Gagal membuat materi.");
    } finally {
      setSaving(false);
    }
  };

  const handleHapus = async (item) => {
    const ok = window.confirm(
      `Hapus materi "${item.judul}"? Materi akan hilang dari semua jadwal yang melampirkannya.`,
    );
    if (!ok) return;

    setDeletingId(item.id_materi);
    try {
      const res = await hapusMateriLampiran(item.id_materi);
      success(res?.message || "Materi berhasil dihapus.");
      loadLampiran();
      onChanged?.();
    } catch (err) {
      toastError(err.message || "Gagal menghapus materi.");
    } finally {
      setDeletingId(null);
    }
  };

  const tutupForm = () => {
    setForm(FORM_AWAL);
    setShowForm(false);
  };

  if (!group) return null;

  const namaKelas = classes
    .map((item) => item.nama_kelas || item.nama_kelompok || getBoosterName(item))
    .filter(Boolean)
    .join(", ");

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Lampiran Materi"
      description={`${formatScheduleDate(group.tanggal)} · ${formatTime(
        group.waktu_mulai,
      )} - ${formatTime(group.waktu_selesai)} WIB`}
      icon={PaperclipIcon}
      size="md"
      contentClassName="max-h-[70vh]"
      footer={
        showForm ? (
          <div className="flex items-center justify-end gap-2">
            <Button
              type="button"
              variant="ghost"
              disabled={saving}
              onClick={tutupForm}
            >
              Batal
            </Button>
            <Button
              type="submit"
              form="form-buat-materi"
              loading={saving}
              disabled={saving}
            >
              <PaperclipIcon size={14} />
              Simpan &amp; Lampirkan
            </Button>
          </div>
        ) : (
          <Button
            type="button"
            className="w-full"
            onClick={() => setShowForm(true)}
          >
            <PlusIcon size={16} />
            Buat materi baru
          </Button>
        )
      }
    >
      <div className="space-y-5">
        {/* INFO KELAS */}
        <div className="flex items-start gap-2 rounded-xl bg-background-tertiary px-3.5 py-2.5 text-xs text-foreground-secondary">
          <UsersIcon size={14} className="mt-0.5 shrink-0 text-foreground-muted" />
          <p>
            Berlaku untuk{" "}
            <span className="font-semibold text-foreground">
              {idJadwal.length} kelas
            </span>
            {namaKelas && (
              <span className="text-foreground-muted"> · {namaKelas}</span>
            )}
          </p>
        </div>

        {/* ================= MATERI TERLAMPIR (disembunyikan saat form dibuka) ================= */}
        {!showForm && (
          <section aria-labelledby="lampiran-terlampir">
            <div className="mb-2 flex items-center justify-between">
              <h3
                id="lampiran-terlampir"
                className="text-sm font-semibold text-foreground"
              >
                Materi terlampir
              </h3>
              <span className="rounded-full bg-background-tertiary px-2 py-0.5 text-xs font-semibold text-foreground-secondary">
                {lampiran.length}
              </span>
            </div>

            {loading ? (
              <div className="space-y-2" aria-busy="true">
                {[0, 1].map((i) => (
                  <div
                    key={i}
                    className="h-14 animate-pulse rounded-xl bg-background-tertiary"
                  />
                ))}
              </div>
            ) : loadError ? (
              <div className="flex items-center justify-between gap-3 rounded-xl border border-danger/30 bg-danger-light px-4 py-3 text-sm text-danger">
                <span>{loadError}</span>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={loadLampiran}
                >
                  Coba lagi
                </Button>
              </div>
            ) : lampiran.length === 0 ? (
              <div className="flex flex-col items-center rounded-xl border-2 border-dashed border-border px-4 py-6 text-center">
                <PaperclipIcon size={20} className="text-foreground-muted" />
                <p className="mt-2 text-sm font-medium text-foreground-secondary">
                  Belum ada materi terlampir
                </p>
                <p className="text-xs text-foreground-muted">
                  Buat materi untuk pertemuan ini, peserta akan melihatnya di
                  jadwal.
                </p>
              </div>
            ) : (
              <ul className="space-y-2">
                {lampiran.map((item) => (
                  <MaterialRow
                    key={item.id_materi}
                    item={item}
                    totalJadwal={idJadwal.length}
                    canDelete={isMine(item)}
                    deleting={deletingId === item.id_materi}
                    onDelete={() => handleHapus(item)}
                  />
                ))}
              </ul>
            )}
          </section>
        )}

        {/* ================= BUAT MATERI ================= */}
        {showForm && (
          <section aria-labelledby="lampiran-buat">
            <div className="mb-4 flex items-center gap-2">
              <button
                type="button"
                onClick={tutupForm}
                disabled={saving}
                className="flex h-7 w-7 items-center justify-center rounded-lg text-foreground-muted transition-colors hover:bg-background-tertiary hover:text-foreground"
                aria-label="Kembali ke daftar materi"
              >
                <ArrowLeftIcon size={16} />
              </button>
              <h3
                id="lampiran-buat"
                className="text-sm font-semibold text-foreground"
              >
                Buat materi baru
              </h3>
              {lampiran.length > 0 && (
                <span className="ml-auto text-xs text-foreground-muted">
                  {lampiran.length} materi sudah terlampir
                </span>
              )}
            </div>

            <form
              id="form-buat-materi"
              onSubmit={handleSubmit}
              className="space-y-4"
            >
              {/* JUDUL */}
              <fieldset>
                <div className="flex items-center justify-between">
                  <legend className="text-xs font-medium text-foreground-secondary">
                    Judul
                  </legend>
                  <div className="flex gap-1 rounded-lg bg-background-tertiary p-0.5 text-xs">
                    {[
                      ["otomatis", "Otomatis"],
                      ["manual", "Manual"],
                    ].map(([val, label]) => (
                      <label
                        key={val}
                        className={`cursor-pointer rounded-md px-2 py-0.5 font-medium ${
                          form.modeJudul === val
                            ? "bg-background text-foreground shadow-sm"
                            : "text-foreground-muted"
                        }`}
                      >
                        <input
                          type="radio"
                          name="modeJudul"
                          className="sr-only"
                          checked={form.modeJudul === val}
                          onChange={() => setField("modeJudul", val)}
                        />
                        {label}
                      </label>
                    ))}
                  </div>
                </div>
                {form.modeJudul === "otomatis" ? (
                  <p className="mt-1.5 break-all rounded-lg border border-dashed border-border bg-background-tertiary px-3 py-2 text-sm text-foreground">
                    {judulOtomatis || "-"}
                  </p>
                ) : (
                  <div className="mt-1.5">
                    <Input
                      size="sm"
                      aria-label="Judul materi"
                      placeholder="Judul materi"
                      maxLength={255}
                      value={form.judul}
                      onChange={(e) => setField("judul", e.target.value)}
                    />
                  </div>
                )}
              </fieldset>

              {/* TIPE */}
              <div>
                <span className="text-xs font-medium text-foreground-secondary">
                  Tipe
                </span>
                <div
                  className="mt-1.5 grid grid-cols-2 gap-2"
                  role="radiogroup"
                  aria-label="Tipe materi"
                >
                  {[
                    ["document", "Dokumen", FileTextIcon],
                    ["video", "Video", VideoCameraIcon],
                  ].map(([val, label, Icon]) => (
                    <label
                      key={val}
                      className={`flex cursor-pointer items-center justify-center gap-2 rounded-lg border px-3 py-2 text-sm font-medium transition-colors ${
                        form.tipe_materi === val
                          ? "border-primary-500 bg-primary-50 text-primary-700"
                          : "border-border text-foreground-secondary hover:bg-background-tertiary"
                      }`}
                    >
                      <input
                        type="radio"
                        name="tipe_materi"
                        className="sr-only"
                        checked={form.tipe_materi === val}
                        onChange={() => setField("tipe_materi", val)}
                      />
                      <Icon size={16} /> {label}
                    </label>
                  ))}
                </div>
              </div>

              {/* LINK */}
              <div>
                <span className="text-xs font-medium text-foreground-secondary">
                  Link {form.tipe_materi === "video" ? "video" : "dokumen"}
                </span>
                <div className="mt-1.5">
                  <Input
                    type="url"
                    size="sm"
                    aria-label="Link materi"
                    placeholder="https://drive.google.com/file/d/..."
                    leftIcon={<LinkSimpleIcon size={14} />}
                    value={form.url_file}
                    onChange={(e) => setField("url_file", e.target.value)}
                  />
                </div>
              </div>

              <label className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-border px-3.5 py-3 text-sm text-foreground">
                <span>
                  <span className="block font-medium">
                    Boleh diunduh peserta
                  </span>
                  <span className="block text-xs text-foreground-muted">
                    Peserta bisa menyimpan file ke perangkatnya
                  </span>
                </span>
                <input
                  type="checkbox"
                  className="h-4 w-4 shrink-0 rounded border-border accent-primary-500"
                  checked={form.is_downloadable}
                  onChange={(e) =>
                    setField("is_downloadable", e.target.checked)
                  }
                />
              </label>
            </form>
          </section>
        )}
      </div>
    </Modal>
  );
}

function MaterialRow({ item, totalJadwal, canDelete, deleting, onDelete }) {
  const video = item.tipe_materi === "video";
  const Icon = video ? VideoCameraIcon : FileTextIcon;

  return (
    <li className="group flex items-center gap-3 rounded-xl border border-border p-3 transition-colors hover:bg-background-tertiary">
      <span
        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
          video ? "bg-danger-light text-danger" : "bg-info-light text-info"
        }`}
        aria-hidden="true"
      >
        <Icon size={16} />
      </span>

      <div className="min-w-0 flex-1">
        {isHttpUrl(item.url_file) ? (
          <a
            href={item.url_file}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex max-w-full items-center gap-1 text-sm font-semibold text-foreground hover:text-primary-600"
          >
            <span className="truncate">{item.judul}</span>
            <ArrowSquareOutIcon
              size={12}
              className="shrink-0 opacity-0 transition-opacity group-hover:opacity-100"
            />
          </a>
        ) : (
          <p className="truncate text-sm font-semibold text-foreground">
            {item.judul}
          </p>
        )}
        <p className="mt-0.5 truncate text-xs text-foreground-muted">
          {video ? "Video" : "Dokumen"}
          {canDelete && " · Dibuat oleh Anda"}
          {item.jumlah_jadwal < totalJadwal &&
            ` · ${item.jumlah_jadwal}/${totalJadwal} kelas`}
        </p>
      </div>

      {canDelete && (
        <button
          type="button"
          onClick={onDelete}
          disabled={deleting}
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-foreground-muted transition-colors hover:bg-danger-light hover:text-danger disabled:opacity-50"
          aria-label={`Hapus materi ${item.judul}`}
          title="Hapus materi"
        >
          <TrashIcon size={16} />
        </button>
      )}
    </li>
  );
}
