import { useId, useState } from "react";
import { PaperclipIcon } from "@phosphor-icons/react";

import Alert from "../../../shared/ui/Alert";
import Button from "../../../shared/ui/Button";
import Checkbox from "../../../shared/ui/Checkbox";
import Field from "../../../shared/ui/Field";
import Modal from "../../../shared/ui/Modal";
import Segmented from "../../../shared/ui/Segmented";
import { isWebLink } from "../utils/material";

const TYPES = [
  { value: "document", label: "Dokumen" },
  { value: "video", label: "Video" },
];

// onSave(material) melempar error bila gagal.
export default function MaterialFormModal({
  session,
  defaultTitle,
  onClose,
  onSave,
}) {
  const formId = useId();
  const [url, setUrl] = useState("");
  const [type, setType] = useState("document");
  const [title, setTitle] = useState(defaultTitle);
  const [downloadable, setDownloadable] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const total = session.classes.length;

  async function submit(event) {
    event.preventDefault();
    const link = url.trim();
    if (!isWebLink(link)) {
      setError("Link harus diawali http:// atau https://");
      return;
    }
    if (!title.trim()) {
      setError("Judul wajib diisi.");
      return;
    }

    setSaving(true);
    setError("");
    try {
      await onSave({
        judul: title.trim(),
        tipe_materi: type,
        url_file: link,
        is_downloadable: downloadable ? 1 : 0,
      });
    } catch (err) {
      setError(err.message);
      setSaving(false);
    }
  }

  return (
    <Modal
      open
      onClose={onClose}
      busy={saving}
      icon={PaperclipIcon}
      eyebrow={session.topik || "Materi"}
      title="Tambah Materi"
      description={
        total > 1
          ? `Dibagikan ke ${total} kelas di sesi ini.`
          : "Dibagikan ke kelas di sesi ini."
      }
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={saving}>
            Batal
          </Button>
          <Button type="submit" form={formId} loading={saving}>
            Simpan
          </Button>
        </>
      }
    >
      <form id={formId} onSubmit={submit} className="space-y-4">
        {error && <Alert>{error}</Alert>}
        <Field
          label="Link materi"
          type="url"
          required
          placeholder="https://drive.google.com/..."
          value={url}
          onChange={(event) => setUrl(event.target.value)}
          disabled={saving}
        />
        <Field
          label="Judul"
          required
          maxLength={255}
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          disabled={saving}
        />
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
          <Segmented
            label="Tipe materi"
            options={TYPES}
            value={type}
            onChange={setType}
            disabled={saving}
          />
          <Checkbox
            label="Boleh diunduh peserta"
            checked={downloadable}
            onChange={(event) => setDownloadable(event.target.checked)}
            disabled={saving}
          />
        </div>
      </form>
    </Modal>
  );
}
