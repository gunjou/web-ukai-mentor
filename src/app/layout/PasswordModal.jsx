import { useState } from "react";
import { KeyIcon } from "@phosphor-icons/react";

import { useAuth } from "../../shared/context/AuthContext";
import { useToast } from "../../shared/context/ToastContext";
import { updatePassword } from "../../shared/services/profileService";
import Alert from "../../shared/ui/Alert";
import Avatar from "../../shared/ui/Avatar";
import Button from "../../shared/ui/Button";
import Modal from "../../shared/ui/Modal";
import PasswordField from "../../shared/ui/PasswordField";

const EMPTY = {
  password_lama: "",
  password_baru: "",
  konfirmasi_password_baru: "",
};

function validate(form) {
  const errors = {};

  if (!form.password_lama) errors.password_lama = "Isi password lama.";
  if (!form.password_baru) errors.password_baru = "Isi password baru.";
  if (!form.konfirmasi_password_baru) {
    errors.konfirmasi_password_baru = "Ulangi password baru.";
  } else if (form.konfirmasi_password_baru !== form.password_baru) {
    errors.konfirmasi_password_baru = "Belum sama dengan password baru.";
  }

  return errors;
}

export default function PasswordModal({ onClose }) {
  const toast = useToast();
  const { user } = useAuth();
  const accountName = user?.nama?.trim() || "Mentor";
  const [form, setForm] = useState(EMPTY);
  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    const { elements } = event.currentTarget;
    const invalid = validate(form);
    const [firstInvalid] = Object.keys(invalid);

    setError("");
    setFieldErrors(invalid);
    if (firstInvalid) {
      elements[firstInvalid].focus();
      return;
    }

    setSaving(true);
    try {
      await updatePassword(form);
      toast.success("Password berhasil diperbarui.", { title: "Tersimpan" });
      onClose();
    } catch (requestError) {
      // Backend hanya mengirim pesan, tanpa nama isian
      if (/^password lama/i.test(requestError.message)) {
        setFieldErrors({ password_lama: requestError.message });
        elements.password_lama.focus();
      } else {
        setError(requestError.message);
      }
      setSaving(false);
    }
  }

  function fieldProps(name) {
    return {
      name,
      required: true,
      value: form[name],
      error: fieldErrors[name],
      onChange: (event) => {
        setForm({ ...form, [name]: event.target.value });
        setFieldErrors({
          ...fieldErrors,
          [name]: "",
          // Kecocokan ikut berubah saat password baru diganti
          ...(name === "password_baru" && { konfirmasi_password_baru: "" }),
        });
      },
    };
  }

  return (
    <Modal
      open
      onClose={onClose}
      busy={saving}
      icon={KeyIcon}
      size="lg"
      title="Ganti password"
      aside={
        <>
          <div className="mb-3 hidden sm:block">
            <Avatar name={accountName} onBrand />
          </div>
          <p className="break-words text-sm font-bold">{accountName}</p>
          <p className="break-words text-[13px] text-brand-fg">{user?.email}</p>
        </>
      }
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
        <PasswordField
          label="Password lama"
          autoComplete="current-password"
          {...fieldProps("password_lama")}
        />
        <div className="space-y-5 border-t border-line pt-5">
          <PasswordField
            label="Password baru"
            autoComplete="new-password"
            {...fieldProps("password_baru")}
          />
          <PasswordField
            label="Ulangi password baru"
            autoComplete="new-password"
            success={
              form.password_baru &&
              form.password_baru === form.konfirmasi_password_baru &&
              "Sudah sama"
            }
            {...fieldProps("konfirmasi_password_baru")}
          />
        </div>
      </form>
    </Modal>
  );
}
