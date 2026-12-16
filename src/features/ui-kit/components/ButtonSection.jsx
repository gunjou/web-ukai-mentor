import { useEffect, useState } from "react";
import {
  ArrowsClockwiseIcon,
  DownloadSimpleIcon,
  MapPinIcon,
  PencilSimpleIcon,
  PlusIcon,
  TrashIcon,
} from "@phosphor-icons/react";

import Button from "../../../shared/ui/Button";
import IconButton from "../../../shared/ui/IconButton";
import { Sheet, Specimen } from "./Specimen";

export default function ButtonSection() {
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!saving) return undefined;

    const timer = setTimeout(() => setSaving(false), 1500);
    return () => clearTimeout(timer);
  }, [saving]);

  return (
    <Sheet>
      <Specimen
        name="Varian"
        rule="Kuning hanya satu per area. Merah hanya di dialog konfirmasi."
      >
        <div className="flex flex-wrap gap-3">
          <Button>Simpan</Button>
          <Button variant="secondary">Lihat detail</Button>
          <Button variant="ghost">Reset filter</Button>
          <Button variant="danger">Hapus</Button>
        </div>
      </Specimen>

      <Specimen
        name="Ukuran"
        rule="40px untuk umum, 32px di dalam baris atau kartu."
      >
        <div className="flex flex-wrap items-center gap-3">
          <Button>Ajukan tukar</Button>
          <Button size="sm">Ajukan tukar</Button>
          <Button variant="secondary" size="sm">
            Batalkan
          </Button>
        </div>
      </Specimen>

      <Specimen
        name="Dengan ikon"
        rule="Ikon dipakai bila mempercepat pengenalan, bukan sebagai hiasan."
      >
        <div className="flex flex-wrap gap-3">
          <Button icon={PlusIcon}>Tambah materi</Button>
          <Button variant="secondary" icon={DownloadSimpleIcon}>
            Unduh PDF
          </Button>
        </div>
      </Specimen>

      <Specimen
        name="Keadaan"
        rule="Tekan Simpan untuk melihat proses. Tombol terkunci sampai selesai."
      >
        <div className="flex flex-wrap gap-3">
          <Button loading={saving} onClick={() => setSaving(true)}>
            {saving ? "Menyimpan..." : "Simpan"}
          </Button>
          <Button disabled>Nonaktif</Button>
          <Button variant="secondary" disabled>
            Nonaktif
          </Button>
        </div>
      </Specimen>

      <Specimen
        name="Tombol ikon"
        rule="Wajib berlabel. Bulat di toolbar, kotak di baris tabel."
      >
        <div className="flex flex-wrap items-center gap-3">
          <IconButton size="md" icon={ArrowsClockwiseIcon} label="Muat ulang" />
          <IconButton icon={PencilSimpleIcon} label="Ubah" />
          <IconButton icon={TrashIcon} label="Hapus" danger />
        </div>
      </Specimen>

      <Specimen
        name="Check-in"
        rule="Selebar layar di HP agar mudah ditekan sambil berdiri di kelas."
      >
        <Button icon={MapPinIcon} className="h-14 w-full text-base font-bold sm:w-72">
          Check-in sekarang
        </Button>
      </Specimen>
    </Sheet>
  );
}
