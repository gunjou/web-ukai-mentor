import { useEffect, useRef, useState } from "react";
import { CameraIcon, CameraRotateIcon } from "@phosphor-icons/react";

import Alert from "../../../shared/ui/Alert";
import Button from "../../../shared/ui/Button";
import { cn } from "../../../shared/lib/cn";

// Bingkai mengikuti arah kamera: tegak di HP, mendatar di laptop
const FRAME =
  "max-h-[50dvh] min-h-48 w-full rounded-[10px] bg-ink object-contain";

const ERRORS = {
  NotAllowedError:
    "Akses kamera ditolak. Izinkan kamera untuk browser ini, lalu coba lagi.",
  NotFoundError: "Kamera tidak ditemukan di perangkat ini.",
  NotReadableError: "Kamera sedang dipakai aplikasi lain.",
};

// Laptop tidak menyebut arah kameranya; webcam menghadap pengguna seperti kamera depan.
function isSelfie(track) {
  const { facingMode } = track.getSettings();
  return facingMode
    ? facingMode === "user"
    : !/back|rear|belakang/i.test(track.label);
}

// Foto hanya dari kamera langsung, bukan dari galeri.
export default function PhotoCapture({ photo, onChange, disabled }) {
  const [open, setOpen] = useState(false);
  const [facing, setFacing] = useState("environment");
  const [mirrored, setMirrored] = useState(false);
  const [canSwitch, setCanSwitch] = useState(false);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState("");
  const [previewUrl, setPreviewUrl] = useState(null);
  const videoRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    let stream = null;
    let closed = false;
    const stop = () => stream?.getTracks().forEach((track) => track.stop());

    async function start() {
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: { ideal: facing },
            width: { ideal: 1280 },
            height: { ideal: 720 },
          },
          audio: false,
        });
        // Modal bisa tertutup saat izin kamera masih ditanyakan
        if (closed) {
          stop();
          return;
        }
        setMirrored(isSelfie(stream.getVideoTracks()[0]));
        videoRef.current.srcObject = stream;

        const devices = await navigator.mediaDevices.enumerateDevices();
        if (closed) return;
        setCanSwitch(
          devices.filter((item) => item.kind === "videoinput").length > 1
        );
      } catch (err) {
        if (closed) return;
        setError(
          ERRORS[err.name] ??
            "Kamera tidak bisa dibuka. Pastikan browser punya izin kamera."
        );
        setOpen(false);
      }
    }

    start();
    return () => {
      closed = true;
      stop();
      setReady(false);
    };
  }, [open, facing]);

  useEffect(() => {
    if (!photo) return undefined;
    const url = URL.createObjectURL(photo);
    setPreviewUrl(url);
    return () => {
      URL.revokeObjectURL(url);
      setPreviewUrl(null);
    };
  }, [photo]);

  function openCamera() {
    setError("");
    onChange(null);
    setOpen(true);
  }

  function takePhoto() {
    const video = videoRef.current;
    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const context = canvas.getContext("2d");
    // Hasil selfie sama dengan pratinjaunya (permintaan user 2026-12-17)
    if (mirrored) {
      context.translate(canvas.width, 0);
      context.scale(-1, 1);
    }
    context.drawImage(video, 0, 0);
    canvas.toBlob(
      (blob) => {
        if (blob) {
          onChange(
            new File([blob], `attendance-${Date.now()}.jpg`, {
              type: "image/jpeg",
            })
          );
        } else {
          setError("Foto gagal dibuat. Coba ambil lagi.");
        }
        setOpen(false);
      },
      "image/jpeg",
      0.9
    );
  }

  return (
    <section aria-label="Foto">
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <h3 className="text-sm font-semibold">Foto</h3>
          <p className="text-[13px] text-fg-muted">
            {photo
              ? "Foto siap dikirim."
              : open
              ? "Pastikan wajah atau suasana kelas terlihat."
              : "Belum diambil."}
          </p>
        </div>
        {open ? (
          <Button variant="secondary" size="sm" onClick={() => setOpen(false)}>
            Tutup Kamera
          </Button>
        ) : (
          <Button
            variant="secondary"
            size="sm"
            icon={CameraIcon}
            onClick={openCamera}
            disabled={disabled}
          >
            {photo ? "Ambil Ulang" : "Buka Kamera"}
          </Button>
        )}
      </div>

      {error && (
        <div className="mt-3">
          <Alert>{error}</Alert>
        </div>
      )}
      {open && (
        <div className="mt-3">
          <video
            ref={videoRef}
            aria-label="Pratinjau kamera"
            autoPlay
            playsInline
            muted
            onLoadedData={() => setReady(true)}
            className={cn(FRAME, mirrored && "-scale-x-100")}
          />
          <div className="mt-3 flex gap-2">
            <Button
              className="flex-1"
              variant="secondary"
              icon={CameraIcon}
              onClick={takePhoto}
              disabled={!ready}
            >
              Ambil Foto
            </Button>
            {canSwitch && (
              <Button
                variant="secondary"
                icon={CameraRotateIcon}
                onClick={() =>
                  setFacing(facing === "user" ? "environment" : "user")
                }
                disabled={!ready}
              >
                Ganti Kamera
              </Button>
            )}
          </div>
        </div>
      )}
      {previewUrl && (
        <img
          src={previewUrl}
          alt="Hasil foto yang akan dikirim"
          className={cn(FRAME, "mt-3")}
        />
      )}
    </section>
  );
}
