import { useState } from "react";

import Checkbox from "../../../shared/ui/Checkbox";
import Field from "../../../shared/ui/Field";
import PasswordField from "../../../shared/ui/PasswordField";
import Switch from "../../../shared/ui/Switch";
import { Sheet, Specimen } from "./Specimen";

export default function FormSection() {
  const [mentor, setMentor] = useState("");
  const [reason, setReason] = useState("");

  return (
    <Sheet>
      <Specimen
        name="Isian"
        rule="Label selalu terlihat. Placeholder hanya contoh, bukan pengganti label."
      >
        <div className="grid max-w-2xl gap-5 sm:grid-cols-2">
          <Field label="Nama lengkap" placeholder="Nama sesuai KTP" required />
          <Field label="Tanggal baru" type="date" />
          <Field label="Jam mulai" type="time" defaultValue="19:00" />
          <Field
            as="select"
            label="Mentor pengganti"
            placeholder="Pilih mentor"
            options={[
              { value: "a", label: "Mentor A" },
              { value: "b", label: "Mentor B" },
            ]}
            value={mentor}
            onChange={setMentor}
          />
          <PasswordField label="Password baru" autoComplete="new-password" />
        </div>
      </Specimen>

      <Specimen
        name="Isian panjang"
        rule="Keterangan di bawah isian menjelaskan batasnya."
      >
        <div className="max-w-2xl">
          <Field
            as="textarea"
            label="Alasan"
            maxLength={200}
            value={reason}
            onChange={(event) => setReason(event.target.value)}
            hint={`${reason.length} dari 200 karakter`}
          />
        </div>
      </Specimen>

      <Specimen
        name="Salah dan nonaktif"
        rule="Pesan menyebutkan cara memperbaiki, bukan hanya bahwa isian salah."
      >
        <div className="grid max-w-2xl gap-5 sm:grid-cols-2">
          <Field
            label="Jam selesai"
            type="time"
            defaultValue="18:00"
            error="Pilih jam setelah 19.00."
          />
          <Field label="Email" defaultValue="nama@email.com" disabled />
        </div>
      </Specimen>

      <Specimen
        name="Centang dan sakelar"
        rule="Centang ikut tersimpan bersama form. Sakelar langsung berlaku."
      >
        <div className="flex flex-wrap gap-x-8 gap-y-3">
          <Checkbox label="Tandai semua hadir" defaultChecked />
          <Checkbox label="Nonaktif" disabled />
          <Switch label="Hanya jadwal saya" defaultChecked />
          <Switch label="Nonaktif" disabled />
        </div>
      </Specimen>
    </Sheet>
  );
}
