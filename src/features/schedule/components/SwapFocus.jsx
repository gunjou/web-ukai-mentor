import { useCallback, useEffect, useState } from "react";
import { SwapIcon } from "@phosphor-icons/react";

import { useToast } from "../../../shared/context/ToastContext";
import Alert from "../../../shared/ui/Alert";
import Badge from "../../../shared/ui/Badge";
import Button from "../../../shared/ui/Button";
import ConfirmDialog from "../../../shared/ui/ConfirmDialog";
import Field from "../../../shared/ui/Field";
import Skeleton from "../../../shared/ui/Skeleton";
import { cn } from "../../../shared/lib/cn";
import { getScheduleSwapDetail, respondToScheduleSwap } from "../services/swapService";
import {
  SWAP_STATUS,
  describeSwap,
  formatDeadline,
  formatGroupSlot,
  getSides,
} from "../utils/swap";
import SwapChange from "./SwapChange";

// Tinggi minimal sama untuk semua status, supaya halaman tidak melompat
export const FOCUS_PANEL =
  "flex min-h-[680px] flex-col overflow-hidden rounded-2xl border border-line bg-card sm:min-h-[500px]";

const DONE = {
  terima: "Permintaan diterima. Jadwal sudah berpindah.",
  tolak: "Permintaan ditolak.",
  batal: "Permintaan dibatalkan.",
};

export function SwapFocusSkeleton() {
  return (
    <div role="status" aria-label="Memuat permintaan" className={FOCUS_PANEL}>
      <div className="space-y-2 p-5 sm:p-6">
        <Skeleton className="h-6 w-64 max-w-full" />
        <Skeleton className="h-4 w-40" />
      </div>
      <div className="flex-1 animate-pulse bg-surface" />
      <div className="h-[120px]" />
    </div>
  );
}

// onChanged dipanggil juga bila ditolak server karena statusnya sudah berubah.
export default function SwapFocus({ requestId, onChanged }) {
  const toast = useToast();
  const [detail, setDetail] = useState(null);
  const [loadError, setLoadError] = useState("");
  const [error, setError] = useState("");
  const [note, setNote] = useState("");
  // Aksi yang sedang dikirim
  const [sending, setSending] = useState("");
  const [confirming, setConfirming] = useState(false);

  const load = useCallback(async () => {
    setLoadError("");
    try {
      const { data } = await getScheduleSwapDetail(requestId);
      setDetail(data);
    } catch (err) {
      setLoadError(err.message);
    }
  }, [requestId]);

  useEffect(() => {
    load();
  }, [load]);

  async function respond(action) {
    setSending(action);
    setError("");
    try {
      await respondToScheduleSwap(
        requestId,
        action,
        action === "batal" ? undefined : { catatan_respon: note.trim() }
      );
    } catch (err) {
      setError(err.message);
      setConfirming(false);
      // Permintaan sudah dijawab, kedaluwarsa, atau jadwalnya berubah
      if (err.status === 409) {
        onChanged();
        await load();
      }
      setSending("");
      return;
    }
    toast.success(DONE[action]);
    setConfirming(false);
    onChanged();
    await load();
    setSending("");
  }

  if (loadError && !detail) {
    return (
      <div className={cn(FOCUS_PANEL, "p-5 sm:p-6")}>
        <Alert
          action={
            <Button variant="secondary" size="sm" onClick={load}>
              Coba Lagi
            </Button>
          }
        >
          {loadError}
        </Alert>
      </div>
    );
  }
  if (!detail) return <SwapFocusSkeleton />;

  const isMove = detail.jenis === "PINDAH";
  const pending = detail.status === "PENDING";
  const incoming = detail.arah === "masuk";
  const partner = (incoming ? detail.mentor_pengaju : detail.mentor_tujuan).nama;
  const status = SWAP_STATUS[detail.status];
  const busy = Boolean(sending);

  return (
    <article className={FOCUS_PANEL}>
      <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3 p-5 sm:flex-nowrap sm:p-6">
        <div className="min-w-0">
          <h2 className="text-balance text-xl font-extrabold leading-tight">
            {describeSwap(detail)}
          </h2>
          {detail.alasan && (
            <p className="mt-1.5 whitespace-pre-line break-words text-sm text-fg-muted">
              Alasan: {detail.alasan}
            </p>
          )}
        </div>
        {pending ? (
          <p className="shrink-0 text-[13px] text-fg-muted">
            {incoming ? "Jawab sebelum" : "Menunggu jawaban sampai"}
            <span
              className={cn(
                "block text-sm font-bold tabular-nums",
                incoming ? "text-warning-text" : "text-fg"
              )}
            >
              {formatDeadline(detail)}
            </span>
          </p>
        ) : (
          <Badge tone={status?.tone}>{status?.label ?? detail.status}</Badge>
        )}
      </div>

      <SwapChange
        isMove={isMove}
        {...getSides(detail)}
        newMentor={
          incoming ? { name: "Anda", replaces: partner } : { name: partner, replaces: "Anda" }
        }
        highlighted={pending || detail.status === "DITERIMA"}
        className="flex-1 border-t border-line"
      />

      {(pending || detail.catatan_respon || error) && (
        <div className="space-y-4 p-5 sm:p-6">
          {error && <Alert>{error}</Alert>}
          {detail.catatan_respon && (
            <div className="text-sm">
              <h3 className="text-[13px] font-semibold text-fg-muted">Catatan dari penerima</h3>
              <p className="mt-1 whitespace-pre-line break-words">{detail.catatan_respon}</p>
            </div>
          )}
          {pending && incoming && (
            <>
              <Field
                label="Catatan (opsional)"
                maxLength={500}
                value={note}
                onChange={(event) => setNote(event.target.value)}
                disabled={busy}
              />
              <div className="flex gap-2 sm:justify-end">
                <Button
                  variant="secondary"
                  className="flex-1 sm:flex-none"
                  onClick={() => respond("tolak")}
                  loading={sending === "tolak"}
                  disabled={busy}
                >
                  Tolak
                </Button>
                <Button
                  className="flex-1 sm:flex-none"
                  onClick={() => setConfirming(true)}
                  disabled={busy}
                >
                  Terima
                </Button>
              </div>
            </>
          )}
          {pending && !incoming && (
            <div className="flex sm:justify-end">
              <Button
                variant="secondary"
                className="flex-1 sm:flex-none"
                onClick={() => respond("batal")}
                loading={busy}
              >
                Batalkan Permintaan
              </Button>
            </div>
          )}
        </div>
      )}

      {confirming && (
        <ConfirmDialog
          open
          icon={SwapIcon}
          title={isMove ? "Terima jadwal ini?" : "Tukar jadwal sekarang?"}
          description={
            isMove
              ? `Anda akan mengajar ${formatGroupSlot(detail.grup_asal)}, menggantikan ${partner}. Perubahan langsung berlaku.`
              : `Anda akan mengajar ${formatGroupSlot(
                  detail.grup_asal
                )}. Jadwal Anda ${formatGroupSlot(
                  detail.grup_tujuan
                )} akan diajar ${partner}. Perubahan langsung berlaku.`
          }
          confirmLabel="Terima"
          busy={sending === "terima"}
          onClose={() => setConfirming(false)}
          onConfirm={() => respond("terima")}
        />
      )}
    </article>
  );
}
