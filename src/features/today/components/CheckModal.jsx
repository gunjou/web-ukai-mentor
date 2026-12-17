import { useState } from "react";
import { MapPinIcon } from "@phosphor-icons/react";

import Alert from "../../../shared/ui/Alert";
import Badge from "../../../shared/ui/Badge";
import Button from "../../../shared/ui/Button";
import Modal from "../../../shared/ui/Modal";
import useGpsLocation from "../hooks/useGpsLocation";
import PhotoCapture from "./PhotoCapture";

function AccuracyBadge({ accuracy }) {
  const [tone, label] =
    accuracy <= 30
      ? ["success", "Presisi"]
      : accuracy <= 100
      ? ["info", "Cukup"]
      : ["warning", "Lemah"];

  return (
    <Badge tone={tone}>
      {label}, ±{Math.round(accuracy)} m
    </Badge>
  );
}

// Sesi offline: lokasi + foto, selalu diambil baru setiap kali modal dibuka.
export default function CheckModal({
  open,
  label,
  classCount,
  busy,
  error,
  onClose,
  onSubmit,
}) {
  const gps = useGpsLocation(open);
  const [photo, setPhoto] = useState(null);

  function close() {
    setPhoto(null);
    onClose();
  }

  async function submit() {
    if (await onSubmit({ ...gps.location, evidence: photo })) close();
  }

  return (
    <Modal
      open={open}
      busy={busy}
      onClose={close}
      icon={MapPinIcon}
      eyebrow="Sesi offline"
      title={label}
      description={
        classCount > 1
          ? `Lokasi dan foto dipakai untuk ${classCount} kelas di sesi ini.`
          : "Lokasi dan foto diambil langsung di tempat mengajar."
      }
      footer={
        <>
          <Button variant="secondary" onClick={close} disabled={busy}>
            Batal
          </Button>
          <Button
            onClick={submit}
            loading={busy}
            disabled={!gps.location || !photo}
          >
            {label}
          </Button>
        </>
      }
    >
      <div className="space-y-5">
        {error && <Alert>{error}</Alert>}
        <section aria-label="Lokasi">
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <h3 className="text-sm font-semibold">Lokasi</h3>
              <div className="text-[13px] text-fg-muted" role="status">
                {gps.loading && "Mencari titik paling akurat, maksimal 12 detik."}
                {gps.location && (
                  <AccuracyBadge accuracy={gps.location.accuracy} />
                )}
                {gps.error && "Belum didapat."}
              </div>
            </div>
            <Button
              variant="secondary"
              size="sm"
              icon={MapPinIcon}
              onClick={gps.retake}
              loading={gps.loading}
              disabled={busy}
            >
              Ambil Ulang
            </Button>
          </div>
          {gps.error && (
            <div className="mt-3">
              <Alert>{gps.error}</Alert>
            </div>
          )}
        </section>
        <PhotoCapture photo={photo} onChange={setPhoto} disabled={busy} />
      </div>
    </Modal>
  );
}
