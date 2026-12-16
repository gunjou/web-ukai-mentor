import { useEffect, useState } from "react";

import Alert from "../../../shared/ui/Alert";
import Button from "../../../shared/ui/Button";
import EmptyState from "../../../shared/ui/EmptyState";
import Skeleton from "../../../shared/ui/Skeleton";
import Toast from "../../../shared/ui/Toast";
import { Sheet, Specimen } from "./Specimen";

const TOASTS = [
  { type: "success", title: "Tersimpan", message: "Kehadiran 24 peserta sudah dicatat." },
  { type: "error", title: "Gagal menyimpan", message: "Periksa koneksi, lalu coba lagi." },
  { type: "warning", title: "Belum lengkap", message: "3 peserta belum diisi." },
  { type: "info", title: "Permintaan baru", message: "Mentor B mengajukan tukar jadwal." },
];

export default function FeedbackSection() {
  const [toast, setToast] = useState(null);

  useEffect(() => {
    if (!toast) return undefined;

    const timer = setTimeout(() => setToast(null), 3000);
    return () => clearTimeout(timer);
  }, [toast]);

  return (
    <Sheet>
      <Specimen
        name="Toast"
        rule="Hasil sebuah aksi. Hilang sendiri setelah 3 detik."
      >
        <div className="flex flex-wrap gap-3">
          {TOASTS.map((item) => (
            <Button
              key={item.type}
              variant="secondary"
              onClick={() => setToast({ ...item })}
            >
              {item.title}
            </Button>
          ))}
        </div>
        <Toast open={Boolean(toast)} {...toast} onClose={() => setToast(null)} />
      </Specimen>

      <Specimen
        name="Alert"
        rule="Keadaan yang menetap di halaman. Gagal memuat selalu punya Coba Lagi."
      >
        <div className="space-y-3">
          <Alert
            action={
              <Button variant="secondary" size="sm">
                Coba Lagi
              </Button>
            }
          >
            Jadwal tidak dapat dimuat.
          </Alert>
          <Alert tone="warning">Check-out belum dilakukan untuk sesi 19.00.</Alert>
          <Alert tone="info">Jadwal ini hasil tukar dengan Mentor B.</Alert>
          <Alert tone="success">Semua peserta sudah diabsen.</Alert>
        </div>
      </Specimen>

      <Specimen
        name="Memuat"
        rule="Kerangka berbentuk isi yang akan muncul, di sini kartu jadwal."
      >
        <div
          role="status"
          aria-label="Memuat jadwal"
          className="flex max-w-xl gap-4 rounded-2xl border border-line p-4"
        >
          <Skeleton className="h-24 w-16 shrink-0" />
          <div className="flex-1 space-y-3">
            <Skeleton className="h-6 w-32" />
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-6 w-full max-w-64" />
          </div>
        </div>
      </Specimen>

      <Specimen name="Kosong" rule="Sebutkan apa yang terjadi dan langkah berikutnya.">
        <div className="rounded-2xl border border-line">
          <EmptyState
            title="Tidak ada jadwal hari ini"
            description="Jadwal berikutnya bisa dilihat di menu Jadwal."
            action={<Button variant="secondary">Buka Jadwal</Button>}
          />
        </div>
      </Specimen>
    </Sheet>
  );
}
