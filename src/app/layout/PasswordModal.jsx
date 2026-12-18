import { useState } from "react";
import { KeyIcon } from "@phosphor-icons/react";

import { useToast } from "../../shared/context/ToastContext";
import { updatePassword } from "../../shared/services/profileService";
import Alert from "../../shared/ui/Alert";
import Button from "../../shared/ui/Button";
import Field from "../../shared/ui/Field";
import Modal from "../../shared/ui/Modal";

const FIELDS = [
  ["password_lama", "Password lama", "current-password"],
  ["password_baru", "Password baru", "new-password"],
  ["konfirmasi_password_baru", "Ulangi password baru", "new-password"],
];

export default function PasswordModal({ onClose }) {
  const toast = useToast();
  const [form, setForm] = useState({
    password_lama: "",
    password_baru: "",
    konfirmasi_password_baru: "",
  });
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    if (!form.password_lama || !form.password_baru) {
      setError("Semua password wajib diisi.");
      return;
    }

    if (form.password_baru !== form.konfirmasi_password_baru) {
      setError("Ulangi password baru dengan isi yang sama.");
      return;
    }

    setSaving(true);
    try {
      await updatePassword(form);
      toast.success("Password berhasil diperbarui.", { title: "Tersimpan" });
      onClose();
    } catch (requestError) {
      setError(requestError.message);
      setSaving(false);
    }
  }

  return (
    <Modal
      open
      onClose={onClose}
      busy={saving}
      icon={KeyIcon}
      eyebrow="Akun"
      title="Ganti password"
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={saving}>
            Batal
          </Button>
          <Button type="submit" form="password-form" loading={saving}>
            Ganti Password
          </Button>
        </>
      }
    >
      <form
        id="password-form"
        onSubmit={handleSubmit}
        noValidate
        className="space-y-5 pb-1"
      >
        {error && <Alert>{error}</Alert>}
        {FIELDS.map(([name, label, autoComplete]) => (
          <Field
            key={name}
            label={label}
            type="password"
            autoComplete={autoComplete}
            required
            value={form[name]}
            onChange={(event) =>
              setForm((current) => ({ ...current, [name]: event.target.value }))
            }
          />
        ))}
      </form>
    </Modal>
  );
}
