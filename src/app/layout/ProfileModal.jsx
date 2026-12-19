import { useCallback, useEffect, useState } from "react";

import { useToast } from "../../shared/context/ToastContext";
import { useAuth } from "../../shared/context/AuthContext";
import { getProfile, updateProfile } from "../../shared/services/profileService";
import Alert from "../../shared/ui/Alert";
import Avatar from "../../shared/ui/Avatar";
import Badge from "../../shared/ui/Badge";
import Button from "../../shared/ui/Button";
import Field from "../../shared/ui/Field";
import Modal from "../../shared/ui/Modal";
import Skeleton from "../../shared/ui/Skeleton";

export default function ProfileModal({ onClose }) {
  const toast = useToast();
  const { user, updateUser } = useAuth();
  const [profile, setProfile] = useState(null);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [loadError, setLoadError] = useState("");
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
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

  const savedName = profile?.nama?.trim() || user?.nama?.trim() || "Mentor";
  const newName = name.trim();
  const newPhone = phone.trim();
  const savedPhone = profile?.no_hp?.trim() || "";
  const changed =
    Boolean(profile) &&
    (newName !== (profile.nama?.trim() || "") || newPhone !== savedPhone);

  async function handleSubmit(event) {
    event.preventDefault();
    if (!changed) return; // Enter di isian tetap mengirim form

    // Backend mengabaikan no_hp kosong, jadi nomor lama tidak akan terhapus
    const invalid = {
      nama: newName ? "" : "Nama wajib diisi.",
      no_hp:
        savedPhone && !newPhone
          ? "Nomor HP tidak bisa dikosongkan. Isi nomor penggantinya."
          : "",
    };

    setError("");
    setFieldErrors(invalid);
    const firstInvalid = Object.keys(invalid).find((key) => invalid[key]);
    if (firstInvalid) {
      event.currentTarget.elements[firstInvalid].focus();
      return;
    }

    const changes = { nama: newName, ...(newPhone && { no_hp: newPhone }) };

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
      media={<Avatar name={savedName} />}
      eyebrow="Ubah profil"
      title={
        <span className="break-words">
          <span className="sr-only">Ubah profil </span>
          {savedName}
        </span>
      }
      description={
        <>
          <p className="break-words">{profile?.email || user?.email}</p>
          {/* Tinggi tetap supaya modal tidak bergeser saat profil selesai dimuat */}
          <div className="mt-2 flex h-6 gap-1.5">
            {profile && (
              <>
                <Badge>
                  <span className="capitalize">{profile.role || "-"}</span>
                </Badge>
                {Number(profile.status) === 1 ? (
                  <Badge tone="success">Aktif</Badge>
                ) : (
                  <Badge>Tidak aktif</Badge>
                )}
              </>
            )}
          </div>
        </>
      }
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={saving}>
            Batal
          </Button>
          <Button
            type="submit"
            form="profile-form"
            loading={saving}
            disabled={!changed}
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
            name="nama"
            error={fieldErrors.nama}
            autoComplete="name"
            required
            value={name}
            onChange={(event) => setName(event.target.value)}
          />
          <Field
            label="Nomor HP"
            name="no_hp"
            error={fieldErrors.no_hp}
            type="tel"
            autoComplete="tel"
            value={phone}
            onChange={(event) => setPhone(event.target.value)}
          />
        </form>
      )}
    </Modal>
  );
}
