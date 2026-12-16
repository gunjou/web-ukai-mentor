import {
  CalendarPlusIcon,
  FingerprintIcon,
  UsersThreeIcon,
} from "@phosphor-icons/react";
import { useNavigate } from "react-router-dom";

import Card from "../ui/Card";
import Button from "../ui/Button";

export default function QuickActions() {
  const navigate = useNavigate();

  return (
    <Card>
      <h3 className="text-base font-semibold text-foreground">Aksi Cepat</h3>

      <p className="mt-1 text-xs text-foreground-muted">
        Akses fitur yang sering digunakan.
      </p>

      <div className="mt-4 grid gap-2">
        <Button
          variant="outline"
          className="justify-start"
          onClick={() => navigate("/schedules")}
        >
          <CalendarPlusIcon size={17} />
          Lihat Jadwal
        </Button>

        <Button
          variant="outline"
          className="justify-start"
          onClick={() => navigate("/my-attendence")}
        >
          <FingerprintIcon size={17} />
          Absensi Saya
        </Button>

        <Button
          variant="outline"
          className="justify-start"
          onClick={() => navigate("/attendence")}
        >
          <UsersThreeIcon size={17} />
          Absensi
        </Button>
      </div>
    </Card>
  );
}
