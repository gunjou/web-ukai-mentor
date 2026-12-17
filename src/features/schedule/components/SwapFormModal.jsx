import { useEffect, useId, useState } from "react";
import { SwapIcon } from "@phosphor-icons/react";

import { getClassName } from "../../../shared/lib/session";
import Alert from "../../../shared/ui/Alert";
import Button from "../../../shared/ui/Button";
import ClassChips from "../../../shared/ui/ClassChips";
import Field from "../../../shared/ui/Field";
import Modal from "../../../shared/ui/Modal";
import SearchInput from "../../../shared/ui/SearchInput";
import Segmented from "../../../shared/ui/Segmented";
import Skeleton from "../../../shared/ui/Skeleton";
import {
  createScheduleSwap,
  getScheduleSwapCandidates,
  getScheduleTransferCandidates,
} from "../services/swapService";
import { filterCandidates, getSwapOptions } from "../utils/swap";
import SwapGroup from "./SwapGroup";
import SwapChange from "./SwapChange";

const KINDS = [
  { value: "TUKAR", label: "Tukar" },
  { value: "PINDAH", label: "Pindah" },
];

// Isi form bisa lebih panjang dari layar
const scrollToError = (node) => node?.scrollIntoView({ block: "nearest" });

export default function SwapFormModal({ sessions, initialSessionId, onClose, onSent }) {
  const formId = useId();
  const [kind, setKind] = useState("TUKAR");
  const [sessionId, setSessionId] = useState(initialSessionId);
  // { query, grup_asal, kandidat } | { query, error }
  const [loaded, setLoaded] = useState(null);
  const [attempt, setAttempt] = useState(0);
  const [search, setSearch] = useState("");
  const [picked, setPicked] = useState(null);
  const [reason, setReason] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const isMove = kind === "PINDAH";
  const options = getSwapOptions(sessions);
  const query = `${kind}-${sessionId}`;
  // null = memuat; balasan untuk pilihan sebelumnya tidak ikut ditampilkan
  const result = loaded?.query === query ? loaded : null;

  useEffect(() => {
    if (!sessionId) return undefined;

    let current = true;
    setLoaded(null);
    setPicked(null);
    setSearch("");
    setError("");
    const getCandidates =
      kind === "PINDAH" ? getScheduleTransferCandidates : getScheduleSwapCandidates;
    getCandidates({ id_jadwal: sessionId })
      .then(({ data }) => current && setLoaded({ ...data, query }))
      .catch((err) => current && setLoaded({ error: err.message, query }));
    return () => {
      current = false;
    };
  }, [kind, sessionId, query, attempt]);

  const found = filterCandidates(result?.kandidat ?? [], search);
  // Yang terpilih tetap terlihat walau tidak cocok dengan pencarian
  const candidates = (result?.kandidat ?? []).filter(
    (item) => item === picked || found.includes(item)
  );

  async function submit(event) {
    event.preventDefault();
    if (!picked) {
      setError(isMove ? "Pilih mentor pengganti." : "Pilih jadwal pengganti.");
      return;
    }

    setSaving(true);
    setError("");
    try {
      await createScheduleSwap({
        jenis: kind,
        id_jadwal_asal: sessionId,
        ...(isMove
          ? { id_mentor_tujuan: picked.id_mentor }
          : { id_jadwal_tujuan: picked.id_jadwal_list[0] }),
        alasan: reason.trim(),
      });
    } catch (err) {
      setError(err.message);
      setSaving(false);
      return;
    }
    onSent();
  }

  return (
    <Modal
      open
      onClose={onClose}
      busy={saving}
      size="lg"
      icon={SwapIcon}
      eyebrow="Jadwal Anda"
      title={isMove ? "Ajukan Pindah" : "Ajukan Tukar"}
      description={
        isMove
          ? "Jadwal Anda diserahkan ke mentor lain setelah ia menerima."
          : "Jadwal Anda bertukar dengan jadwal mentor lain setelah ia menerima."
      }
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={saving}>
            Batal
          </Button>
          <Button type="submit" form={formId} loading={saving} disabled={!result?.kandidat}>
            Kirim Permintaan
          </Button>
        </>
      }
    >
      <form id={formId} onSubmit={submit} className="space-y-4">
        <Segmented
          label="Jenis permintaan"
          options={KINDS}
          value={kind}
          onChange={setKind}
          disabled={saving}
        />
        <Field
          as="select"
          label="Jadwal Anda"
          placeholder="Pilih jadwal"
          required
          options={options}
          value={sessionId}
          onChange={setSessionId}
          disabled={saving || options.length === 0}
          hint={
            options.length === 0
              ? "Tidak ada jadwal mendatang yang bisa diajukan."
              : "Semua kelas di jam yang sama ikut."
          }
        />

        {sessionId && !result && (
          <div role="status" aria-label="Memuat kandidat" className="space-y-3">
            <Skeleton className="h-16 w-full" />
            <Skeleton className="h-16 w-full" />
          </div>
        )}
        {result?.error && (
          <Alert
            action={
              <Button variant="secondary" size="sm" onClick={() => setAttempt(attempt + 1)}>
                Coba Lagi
              </Button>
            }
          >
            {result.error}
          </Alert>
        )}
        {result?.kandidat && (
          <>
            <SwapChange
              isMove={isMove}
              current={result.grup_asal}
              replacement={isMove ? null : picked}
              newMentor={isMove && picked && { name: picked.nama_mentor, replaces: "Anda" }}
              placeholder="Belum dipilih"
              className="overflow-hidden rounded-xl border border-line"
            />
            <fieldset disabled={saving} className="min-w-0">
              <legend className="text-[13px] font-semibold">
                {isMove ? "Mentor pengganti" : "Jadwal pengganti"}
                <span className="text-danger-text"> *</span>
              </legend>
              {!isMove && (
                <p className="mt-0.5 text-[13px] text-fg-subtle">
                  Hanya jadwal sampai 14 hari ke depan.
                </p>
              )}
              {result.kandidat.length > 0 && (
                <SearchInput
                  label={isMove ? "Cari mentor" : "Cari mentor, kelas, atau topik"}
                  className="mt-2 sm:w-full"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  // Enter di sini mencari, bukan mengirim permintaan
                  onKeyDown={(event) => event.key === "Enter" && event.preventDefault()}
                />
              )}
              {candidates.length === 0 ? (
                <p className="py-6 text-center text-sm text-fg-muted">
                  {search
                    ? "Tidak ada yang cocok dengan pencarian."
                    : isMove
                    ? "Tidak ada mentor yang bisa menerima jadwal ini."
                    : "Tidak ada jadwal yang bisa ditukar."}
                </p>
              ) : (
                <div className="mt-3 max-h-72 divide-y divide-line overflow-y-auto rounded-xl border border-line">
                  {candidates.map((item) => (
                    <div
                      key={isMove ? item.id_mentor : item.id_jadwal_list[0]}
                      className="hover:bg-surface has-[:checked]:bg-accent-50"
                    >
                      <label className="flex cursor-pointer items-start gap-3 px-4 py-3">
                        <input
                          type="radio"
                          name={`${formId}-candidate`}
                          checked={picked === item}
                          onChange={() => {
                            setPicked(item);
                            setError("");
                          }}
                          className="mt-0.5 h-4 w-4 shrink-0 accent-[var(--accent)]"
                        />
                        {isMove ? (
                          <span className="text-sm font-semibold">{item.nama_mentor}</span>
                        ) : (
                          <SwapGroup group={item} />
                        )}
                      </label>
                      {/* Di luar label: tombol "+N lainnya" tidak ikut memilih */}
                      {!isMove && (
                        <ClassChips
                          classes={item.jadwal.map(getClassName)}
                          max={2}
                          className="-mt-1 pb-3 pl-11 pr-4"
                        />
                      )}
                    </div>
                  ))}
                </div>
              )}
            </fieldset>
          </>
        )}

        <Field
          as="textarea"
          label="Alasan (opsional)"
          maxLength={500}
          hint={`${reason.length}/500`}
          value={reason}
          onChange={(event) => setReason(event.target.value)}
          disabled={saving}
        />
        {error && (
          <div ref={scrollToError}>
            <Alert>{error}</Alert>
          </div>
        )}
      </form>
    </Modal>
  );
}
