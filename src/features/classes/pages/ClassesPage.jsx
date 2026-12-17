import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import Alert from "../../../shared/ui/Alert";
import Button from "../../../shared/ui/Button";
import EmptyState from "../../../shared/ui/EmptyState";
import PageHero from "../../../shared/ui/PageHero";
import Skeleton from "../../../shared/ui/Skeleton";
import ClassDetail from "../components/ClassDetail";
import ClassOverview from "../components/ClassOverview";
import useClasses from "../hooks/useClasses";

const PANEL = "rounded-2xl border border-line bg-card";

// /classes = gambaran semua kelas, /classes/:classId = rincian satu kelas
export default function ClassesPage() {
  const { classId } = useParams();
  const navigate = useNavigate();
  const { classes, sessions, error, reload } = useClasses();
  const [view, setView] = useState({ type: "class", search: "", pages: {} });
  const selected = classes?.find((item) => item.id === classId);

  return (
    <>
      {!selected && <PageHero title="Kelas" />}
      {error && (
        <div className="mb-4">
          <Alert
            tone={classes ? "warning" : "danger"}
            action={
              <Button variant="secondary" size="sm" onClick={reload}>
                Coba Lagi
              </Button>
            }
          >
            {error}
          </Alert>
        </div>
      )}

      {!classes && !error && (
        <div role="status" aria-label="Memuat kelas" className={`${PANEL} space-y-4 p-5`}>
          <Skeleton className="h-5 w-40" />
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-12 w-full" />
        </div>
      )}
      {selected && <ClassDetail key={selected.id} classItem={selected} />}
      {classes && classId && !selected && (
        <div className={PANEL}>
          <EmptyState
            title="Kelas tidak ditemukan"
            description="Kelas ini tidak ada di daftar kelas Anda."
            action={
              <Button variant="secondary" onClick={() => navigate("/classes")}>
                Semua Kelas
              </Button>
            }
          />
        </div>
      )}
      {classes && !classId && (
        <ClassOverview
          classes={classes}
          sessions={sessions}
          view={view}
          onViewChange={setView}
        />
      )}
    </>
  );
}
