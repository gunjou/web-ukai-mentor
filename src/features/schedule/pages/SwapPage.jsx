import { useEffect, useState } from "react";
import { SwapIcon } from "@phosphor-icons/react";
import { useLocation, useSearchParams } from "react-router-dom";

import { useToast } from "../../../shared/context/ToastContext";
import Button from "../../../shared/ui/Button";
import PageHero from "../../../shared/ui/PageHero";
import SwapFormModal from "../components/SwapFormModal";
import SwapRequests from "../components/SwapRequests";
import { getOwnSessions } from "../../../shared/services/scheduleService";

const SENT_VIEW = { type: "keluar", status: "PENDING", page: 1 };

// ?request=<id> memilih permintaan; state.sent = baru mengajukan dari detail Jadwal
export default function SwapPage() {
  const toast = useToast();
  const { state } = useLocation();
  const [params, setParams] = useSearchParams();
  const [view, setView] = useState(
    state?.sent ? SENT_VIEW : { type: "masuk", status: "", page: 1 }
  );
  // null = form tertutup
  const [sessions, setSessions] = useState(null);
  const [opening, setOpening] = useState(false);

  // Browser menyimpan state ini; tanpa dihapus, muat ulang halaman kembali ke Terkirim
  useEffect(() => {
    if (state?.sent) setParams({}, { replace: true });
  }, [state, setParams]);

  // Pilihan lama belum tentu ada di daftar baru
  function changeView(next) {
    setView(next);
    setParams({}, { replace: true });
  }

  async function openForm() {
    setOpening(true);
    try {
      setSessions(await getOwnSessions());
    } catch (err) {
      toast.error(`Jadwal Anda gagal dimuat. ${err.message}`);
    }
    setOpening(false);
  }

  function finishForm() {
    setSessions(null);
    toast.success("Permintaan terkirim.");
    changeView({ ...SENT_VIEW });
  }

  return (
    <>
      <PageHero
        title="Tukar & Pindah"
        action={
          <Button icon={SwapIcon} onClick={openForm} loading={opening}>
            Ajukan
          </Button>
        }
      />
      <SwapRequests
        view={view}
        onViewChange={changeView}
        requestId={params.get("request")}
        onSelect={(id) => setParams({ request: id }, { replace: true })}
      />
      {sessions && (
        <SwapFormModal
          sessions={sessions}
          initialSessionId={null}
          onClose={() => setSessions(null)}
          onSent={finishForm}
        />
      )}
    </>
  );
}
