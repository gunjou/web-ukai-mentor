import { useState } from "react";

import { getWeek } from "../../../shared/lib/week";
import Button from "../../../shared/ui/Button";
import ScheduleCard from "../../../shared/ui/ScheduleCard";
import WeekPicker from "../../../shared/ui/WeekPicker";
import { Sheet, Specimen } from "./Specimen";

export default function ScheduleSection() {
  const week = getWeek(new Date());
  const today = week.find((day) => day.isToday).key;
  const [date, setDate] = useState(today);

  return (
    <Sheet>
      <Specimen
        name="Pemilih minggu"
        rule="Turunan kalender di Login. Blok kuning = hari dipilih, garis kuning = hari ini."
      >
        <div className="overflow-hidden rounded-2xl bg-brand pt-5">
          <WeekPicker
            value={date}
            onChange={setDate}
            counts={{ [week[0].key]: 1, [today]: 2, [week[5].key]: 3 }}
          />
        </div>
      </Specimen>

      <Specimen
        name="Kartu jadwal"
        rule="Tanggal dan jam terbaca lebih dulu. Kuning lembut menandai jadwal terpilih."
      >
        <div className="grid items-start gap-4 2xl:grid-cols-2">
          <ScheduleCard
            selected
            date={date}
            start="19.00"
            end="21.00"
            type="ONLINE"
            mentor="Mentor A"
            classes={["Kelas Reguler A", "Intensif (Booster)"]}
          >
            <Button className="w-full sm:w-auto">Check-in</Button>
          </ScheduleCard>
          <ScheduleCard
            date={date}
            start="09.00"
            end="11.30"
            type="OFFLINE"
            mentor="Mentor B"
            classes={["A1", "A2", "A3", "B1", "B2", "B3", "C1", "C2"].map(
              (name) => `Kelas ${name}`
            )}
          />
        </div>
      </Specimen>
    </Sheet>
  );
}
