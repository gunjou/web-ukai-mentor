import { useState } from "react";

import Alert from "../../../shared/ui/Alert";
import Button from "../../../shared/ui/Button";
import EmptyState from "../../../shared/ui/EmptyState";
import PageHero from "../../../shared/ui/PageHero";
import ScheduleCard from "../../../shared/ui/ScheduleCard";
import Skeleton from "../../../shared/ui/Skeleton";
import { cn } from "../../../shared/lib/cn";
import ParticipantRoster from "../../../shared/components/ParticipantRoster";
import SessionFocus from "../components/SessionFocus";
import SessionList from "../components/SessionList";
import useToday from "../hooks/useToday";
import { pickSession } from "../utils/session";
import { formatClock, getClassNames } from "../../../shared/lib/session";

function TodaySkeleton() {
  return (
    <div
      role="status"
      aria-label="Memuat jadwal hari ini"
      className="rounded-2xl border border-line bg-card p-5 md:p-6"
    >
      <Skeleton className="h-5 w-40" />
      <Skeleton className="mt-6 h-12 w-64 max-w-full" />
      <Skeleton className="mt-8 h-5 w-52" />
      <Skeleton className="mt-10 h-3 w-full" />
    </div>
  );
}

function NoSession({ next }) {
  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-line bg-card">
        <EmptyState
          title="Tidak ada jadwal hari ini"
          description={
            next
              ? "Jadwal mengajar Anda berikutnya ada di bawah."
              : "Jadwal berikutnya juga belum ada. Jadwal baru akan tampil di sini."
          }
        />
      </div>
      {next && (
        <section aria-labelledby="next-session">
          <h2 id="next-session" className="mb-3 text-base font-bold">
            Jadwal berikutnya
          </h2>
          <ScheduleCard
            date={next.tanggal_efektif}
            start={formatClock(next.waktu_mulai_efektif)}
            end={formatClock(next.waktu_selesai_efektif)}
            type={next.type_pertemuan}
            mentor={next.topik || "Topik belum diisi"}
            classes={getClassNames(next)}
          />
        </section>
      )}
    </div>
  );
}

export default function TodayPage() {
  const { data, error, now, reload, saveAttendance, checkMentor } =
    useToday();
  // null = ikuti jam, lihat pickSession
  const [selectedId, setSelectedId] = useState(null);

  const sessions = data?.sessions ?? [];
  const session =
    sessions.find((item) => item.id_jadwal === selectedId) ??
    pickSession(sessions, now);

  function handleSave(participant, status) {
    // Mentor sedang mencatat: jangan pindah sesi sendiri saat jamnya habis
    setSelectedId(session.id_jadwal);
    return saveAttendance(participant, status);
  }

  return (
    <div className="space-y-4">
      <PageHero title="Hari Ini" />
      {error && (
        <Alert
          action={
            <Button variant="secondary" size="sm" onClick={reload}>
              Coba Lagi
            </Button>
          }
        >
          {error}
        </Alert>
      )}
      {!data && !error && <TodaySkeleton />}
      {data && !session && <NoSession next={data.next} />}
      {session && (
        <div
          className={cn(
            "grid grid-cols-[minmax(0,1fr)] items-start gap-4 lg:gap-6",
            sessions.length > 1 && "lg:grid-cols-[minmax(0,1fr)_300px]"
          )}
        >
          {sessions.length > 1 && (
            <div className="lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:self-stretch">
              <SessionList
                sessions={sessions}
                selectedId={session.id_jadwal}
                now={now}
                onSelect={setSelectedId}
              />
            </div>
          )}
          <SessionFocus
            session={session}
            now={now}
            onStart={() => setSelectedId(session.id_jadwal)}
            onCheck={(action, evidence) => checkMentor(session, action, evidence)}
            onRetry={reload}
          />
          <ParticipantRoster
            key={session.id_jadwal}
            session={session}
            onSave={handleSave}
            onRetry={reload}
          />
        </div>
      )}
    </div>
  );
}
