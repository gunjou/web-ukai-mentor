import { useCallback, useEffect, useRef, useState } from "react";
import { ImageIcon } from "@phosphor-icons/react";

import { formatClock } from "../../../shared/lib/session";
import Alert from "../../../shared/ui/Alert";
import Button from "../../../shared/ui/Button";
import Modal from "../../../shared/ui/Modal";
import Skeleton from "../../../shared/ui/Skeleton";
import { getSessionProofs } from "../services/scheduleService";

const FRAME =
  "relative grid aspect-[4/3] w-full place-items-center overflow-hidden rounded-[10px] border border-line bg-surface text-center text-[13px] text-fg-muted";

function Proof({ label, at, url }) {
  const [failed, setFailed] = useState(false);
  const [open, setOpen] = useState(false);

  return (
    <figure className="min-w-0">
      {url ? (
        <button
          type="button"
          aria-label={`${failed ? "Muat ulang" : "Lihat"} foto ${label.toLowerCase()}`}
          onClick={() => (failed ? setFailed(false) : setOpen(true))}
          className={FRAME}
        >
          {failed ? (
            <span className="px-3">Foto gagal dimuat. Tekan untuk mencoba lagi.</span>
          ) : (
            <img
              src={url}
              alt=""
              onError={() => setFailed(true)}
              className="absolute inset-0 h-full w-full object-contain"
            />
          )}
        </button>
      ) : (
        <div className={FRAME}>{at ? "Tanpa foto" : "Belum ada"}</div>
      )}
      <figcaption className="mt-1.5 text-[13px]">
        {at ? (
          <>
            {label} <span className="font-semibold">{formatClock(at)} WIB</span>
          </>
        ) : (
          <span className="text-fg-muted">Belum {label.toLowerCase()}</span>
        )}
      </figcaption>
      <Modal
        open={open}
        onClose={() => setOpen(false)}
        size="lg"
        icon={ImageIcon}
        title={`Foto ${label}`}
        description={at && `${formatClock(at)} WIB`}
        footer={
          <Button variant="secondary" onClick={() => setOpen(false)}>
            Tutup
          </Button>
        }
      >
        <img
          src={url}
          alt={`Bukti ${label.toLowerCase()}`}
          className="mx-auto max-h-[65dvh] max-w-full rounded-[10px]"
        />
      </Modal>
    </figure>
  );
}

// Foto dan jam check-in/out sesi offline, hanya untuk dilihat.
export default function SessionProof({ session }) {
  const [proofs, setProofs] = useState(null);
  const [failed, setFailed] = useState(false);
  // Isi sesi tidak berubah selama detailnya terbuka
  const current = useRef(session);

  const load = useCallback(async () => {
    setFailed(false);
    try {
      setProofs(await getSessionProofs(current.current));
    } catch {
      setFailed(true);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  if (failed) {
    return (
      <Alert
        action={
          <Button variant="secondary" size="sm" onClick={load}>
            Coba Lagi
          </Button>
        }
      >
        Bukti hadir gagal dimuat.
      </Alert>
    );
  }

  if (!proofs) {
    return (
      <div role="status" aria-label="Memuat bukti hadir" className="grid grid-cols-2 gap-3">
        <Skeleton className="aspect-[4/3]" />
        <Skeleton className="aspect-[4/3]" />
      </div>
    );
  }

  const isPartial = proofs[0].classNames.length < session.classes.length;

  return (
    <div className="space-y-4">
      {proofs.map(({ classNames, checkIn, checkOut }) => (
        <div key={classNames.join()}>
          {isPartial && (
            <p className="mb-1.5 text-[13px] font-semibold">{classNames.join(", ")}</p>
          )}
          <div className="grid grid-cols-2 gap-3">
            <Proof label="Check-in" {...checkIn} />
            <Proof label="Check-out" {...checkOut} />
          </div>
        </div>
      ))}
    </div>
  );
}
