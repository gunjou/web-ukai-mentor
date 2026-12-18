import { useEffect, useState } from "react";
import { BellIcon, CalendarBlankIcon, SwapIcon, TrashIcon } from "@phosphor-icons/react";

import Button from "../../../shared/ui/Button";
import ConfirmDialog from "../../../shared/ui/ConfirmDialog";
import Field from "../../../shared/ui/Field";
import Modal from "../../../shared/ui/Modal";
import Popover from "../../../shared/ui/Popover";
import { Sheet, Specimen } from "./Specimen";

export default function ModalSection() {
  const [opened, setOpened] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [mentor, setMentor] = useState("b");
  const close = () => setOpened(null);

  useEffect(() => {
    if (!deleting) return undefined;

    const timer = setTimeout(() => {
      setDeleting(false);
      setOpened(null);
    }, 1500);
    return () => clearTimeout(timer);
  }, [deleting]);

  return (
    <Sheet>
      <Specimen
        name="Form"
        rule="Konteks kecil di atas, aksi sebagai judul. Isi bisa digulir, tombol tetap terlihat."
      >
        <Button variant="secondary" onClick={() => setOpened("form")}>
          Buka form
        </Button>
        <Modal
          open={opened === "form"}
          onClose={close}
          icon={SwapIcon}
          eyebrow="Kelas Reguler A"
          title="Ajukan tukar jadwal"
          description="Mentor tujuan harus menyetujui sebelum jadwal berubah."
          footer={
            <>
              <Button variant="secondary" onClick={close}>
                Batal
              </Button>
              <Button onClick={close}>Ajukan Tukar</Button>
            </>
          }
        >
          <div className="space-y-5 pb-1">
            <Field
              as="select"
              label="Mentor tujuan"
              options={[
                { value: "b", label: "Mentor B" },
                { value: "c", label: "Mentor C" },
              ]}
              value={mentor}
              onChange={setMentor}
            />
            <Field as="textarea" label="Alasan" />
          </div>
        </Modal>
      </Specimen>

      <Specimen
        name="Konfirmasi"
        rule="Satu-satunya tempat tombol merah. Tidak bisa ditutup saat sedang diproses."
      >
        <Button variant="secondary" onClick={() => setOpened("confirm")}>
          Buka konfirmasi
        </Button>
        <ConfirmDialog
          open={opened === "confirm"}
          onClose={close}
          onConfirm={() => setDeleting(true)}
          busy={deleting}
          danger
          icon={TrashIcon}
          title="Hapus lampiran materi?"
          description="Peserta tidak bisa membukanya lagi dari jadwal ini."
          confirmLabel="Hapus"
        />
      </Specimen>

      <Specimen name="Informasi" rule="Tanpa keputusan, cukup satu tombol Tutup.">
        <Button variant="secondary" onClick={() => setOpened("info")}>
          Buka informasi
        </Button>
        <Modal
          open={opened === "info"}
          onClose={close}
          icon={CalendarBlankIcon}
          eyebrow="Jadwal"
          title="Detail jadwal"
          footer={
            <Button variant="secondary" onClick={close}>
              Tutup
            </Button>
          }
        >
          <dl className="grid grid-cols-[88px_1fr] gap-y-2 text-sm">
            <dt className="text-fg-subtle">Jam</dt>
            <dd className="font-semibold tabular-nums">19.00–21.00</dd>
            <dt className="text-fg-subtle">Tipe</dt>
            <dd className="font-semibold">Online</dd>
            <dt className="text-fg-subtle">Kelas</dt>
            <dd className="font-semibold">Kelas Reguler A</dd>
          </dl>
        </Modal>
      </Specimen>

      <Specimen
        name="Panel tombol"
        rule="Untuk tombol di atas merah. Tertutup dengan Esc atau klik di luar; di bawah 1280px menempel di kanan atas layar."
      >
        <div className="flex justify-end rounded-2xl bg-brand p-4">
          <Popover
            label="Contoh notifikasi"
            panelClassName="w-72"
            trigger={<BellIcon size={18} aria-hidden="true" />}
          >
            {(closePanel) => (
              <div className="space-y-3 p-5 text-sm">
                <p className="font-bold">Permintaan menunggu</p>
                <p className="text-fg-muted">Mentor B mengajukan tukar jadwal.</p>
                <Button variant="secondary" size="sm" onClick={closePanel}>
                  Tutup
                </Button>
              </div>
            )}
          </Popover>
        </div>
      </Specimen>
    </Sheet>
  );
}
