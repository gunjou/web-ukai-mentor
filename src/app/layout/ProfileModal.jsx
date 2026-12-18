import { useCallback, useEffect, useState } from "react";
import { UserIcon } from "@phosphor-icons/react";

import { useToast } from "../../shared/context/ToastContext";
import { useAuth } from "../../shared/context/AuthContext";
import { getProfile, updateProfile } from "../../shared/services/profileService";
import Alert from "../../shared/ui/Alert";
import Button from "../../shared/ui/Button";
import Field from "../../shared/ui/Field";
import Modal from "../../shared/ui/Modal";
import Skeleton from "../../shared/ui/Skeleton";

export default function ProfileModal({ onClose }) {
  const toast = useToast();
  const { updateUser } = useAuth();
  const [profile, setProfile] = useState(null);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [loadError, setLoadError] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoadError("");
    try {
      const response = await getProfile();
      const data = response?.data || response;

      setProfile(data);
      setName(data?.nama || "");
      setPhone(data?.no_hp || "");
    } catch (requestError) {
      setLoadError(requestError.message);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    const changes = { nama: name.trim(), no_hp: phone.trim() || null };

    if (!changes.nama) {
      setError("Nama wajib diisi.");
      return;
    }

    setSaving(true);
    try {
      await updateProfile(changes);
      updateUser(changes);
      toast.success("Profil berhasil diperbarui.", { title: "Tersimpan" });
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
      icon={UserIcon}
      eyebrow="Akun"
      title="Ubah profil"
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={saving}>
            Batal
          </Button>
          <Button
            type="submit"
            form="profile-form"
            loading={saving}
            disabled={!profile}
          >
            Simpan
          </Button>
        </>
      }
    >
      {loadError && (
        <Alert
          action={
            <Button variant="secondary" size="sm" onClick={load}>
              Coba Lagi
            </Button>
          }
        >
          {loadError}
        </Alert>
      )}

      {!profile && !loadError && (
        <div role="status" aria-label="Memuat profil" className="space-y-5">
          <Skeleton className="h-16" />
          <Skeleton className="h-16" />
          <Skeleton className="h-16" />
        </div>
      )}

      {profile && (
        <form
          id="profile-form"
          onSubmit={handleSubmit}
          noValidate
          className="space-y-5 pb-1"
        >
          {error && <Alert>{error}</Alert>}
          <Field
            label="Nama"
            autoComplete="name"
            required
            value={name}
            onChange={(event) => setName(event.target.value)}
          />
          <Field
            label="Nomor HP"
            type="tel"
            autoComplete="tel"
            hint="Boleh dikosongkan."
            value={phone}
            onChange={(event) => setPhone(event.target.value)}
          />
          <Field
            label="Email"
            hint="Email tidak bisa diubah di sini."
            value={profile.email || ""}
            disabled
            readOnly
          />
          <dl className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <dt className="text-[13px] text-fg-subtle">Role</dt>
              <dd className="font-semibold capitalize">{profile.role || "-"}</dd>
            </div>
            <div>
              <dt className="text-[13px] text-fg-subtle">Status</dt>
              <dd className="font-semibold">
                {Number(profile.status) === 1 ? "Aktif" : "Tidak aktif"}
              </dd>
            </div>
          </dl>
        </form>
      )}
    </Modal>
  );
}
