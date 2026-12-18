import { useState } from "react";
import { WhatsappLogoIcon } from "@phosphor-icons/react";

import { formatTime } from "../../../shared/lib/schedule";
import Alert from "../../../shared/ui/Alert";
import Badge from "../../../shared/ui/Badge";
import Button from "../../../shared/ui/Button";
import Modal from "../../../shared/ui/Modal";
import Skeleton from "../../../shared/ui/Skeleton";
import Tabs from "../../../shared/ui/Tabs";
import useParticipantDetail from "../hooks/useParticipantDetail";
import { HOMEROOM_TABS } from "../utils/classes";
import { formatDay, getWhatsAppUrl } from "../utils/participantDetail";

const TABS = HOMEROOM_TABS.map(({ value, short }) => ({ value, label: short }));

const STATUS = {
  HADIR: { tone: "success", label: "Hadir" },
  IZIN: { tone: "warning", label: "Izin" },
  SAKIT: { tone: "info", label: "Sakit" },
  ALPHA: { tone: "danger", label: "Alpha" },
  BELUM_DICATAT: { tone: "warning", label: "Belum dicatat" },
  BELUM: { tone: "neutral", label: "Belum dimulai" },
};

const join = (parts) => parts.filter(Boolean).join(" · ");

function Session({ item }) {
  const { tone, label } = STATUS[item.status_kehadiran] ?? {
    tone: "neutral",
    label: item.status_kehadiran,
  };
  const day = formatDay(item.tanggal_efektif, {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  });

  return (
    <Row
      title={item.topik?.trim() || "Tanpa topik"}
      note={join([
        `${day}, ${formatTime(item.waktu_mulai_efektif)}`,
        item.type_pertemuan === "ONLINE" ? "Online" : "Offline",
        item.nama_mentor,
        item.nama_kelompok,
      ])}
    >
      <Badge tone={tone}>
        {item.jenis_absensi === "susulan" ? `${label} (susulan)` : label}
      </Badge>
    </Row>
  );
}

function Material({ item, inAll }) {
  return (
    <Row title={item.judul} note={inAll && item.nama_modul}>
      {item.sudah_dibuka ? (
        <Badge tone="success">Dibuka {formatDay(item.last_opened_at)}</Badge>
      ) : (
        <Badge>Belum dibuka</Badge>
      )}
    </Row>
  );
}

function Tryout({ item, inAll }) {
  const end = item.access_end_at;

  return (
    <Row
      title={item.judul}
      note={join([
        `${item.soal_dikerjakan}/${item.total_soal} soal`,
        end && !item.sudah_berakhir && `sampai ${formatDay(end)}, ${end.slice(11, 16)}`,
        end && item.sudah_berakhir && `ditutup ${formatDay(end)}`,
      ])}
    >
      {inAll && item.sudah_berakhir && item.tunggakan > 0 && <Badge tone="danger">Sudah berakhir</Badge>}
      {item.total_soal > 0 && item.tunggakan === 0 && <Badge tone="success">Selesai</Badge>}
    </Row>
  );
}

const VIEWS = {
  attendance: {
    Item: Session,
    key: "id_jadwal",
    noun: "sesi",
    clear: "Tidak ada sesi yang terlewat.",
    getSummary: (summary, month) =>
      join([
        summary.terlaksana
          ? `Hadir ${summary.hadir} dari ${summary.terlaksana} sesi terlaksana (${summary.persentase_hadir}%)`
          : "Belum ada sesi terlaksana",
        month || "semua bulan",
      ]),
  },
  materials: {
    Item: Material,
    key: "id_materi",
    noun: "materi",
    clear: "Semua materi sudah dibuka.",
    getSummary: (summary) =>
      join([
        `Dibuka ${summary.materi_dibuka} dari ${summary.total_materi} materi (${summary.progress_percentage}%)`,
        summary.last_opened_at
          ? `terakhir membuka ${formatDay(summary.last_opened_at)}`
          : "belum pernah membuka",
      ]),
  },
  tryouts: {
    Item: Tryout,
    key: "id_tryout",
    noun: "tryout",
    clear: "Semua tryout sudah selesai.",
    getSummary: (summary) =>
      `Dikerjakan ${summary.soal_dikerjakan} dari ${summary.total_soal} soal (${summary.progress_percentage}%)`,
  },
};

function Row({ title, note, children }) {
  return (
    <li className="flex items-start justify-between gap-4 py-2.5">
      <span className="min-w-0">
        <b className="block break-words text-sm font-semibold">{title}</b>
        {note && <span className="block text-[13px] text-fg-muted">{note}</span>}
      </span>
      <span className="shrink-0">{children}</span>
    </li>
  );
}

// inAll: di "Lihat semua", keterangan yang biasanya ada di judul grup ditulis per baris
function Group({ title, items, view, inAll }) {
  const { Item, key } = VIEWS[view];

  return (
    <section>
      <h3 className="text-[13px] font-bold text-fg-muted">
        {title} ({items.length})
      </h3>
      <ul className="divide-y divide-line">
        {items.map((item) => (
          <Item key={item[key]} item={item} inAll={inAll} />
        ))}
      </ul>
    </section>
  );
}

function Panel({ view, monthLabel, detail, error, reload }) {
  const [showAll, setShowAll] = useState(false);
  const { noun, clear, getSummary } = VIEWS[view];

  if (error) {
    return (
      <Alert
        action={
          <Button variant="secondary" size="sm" onClick={reload}>
            Coba Lagi
          </Button>
        }
      >
        {error}
      </Alert>
    );
  }
  if (!detail) {
    return (
      <div role="status" aria-label="Memuat rincian" className="space-y-4">
        {Array.from({ length: 4 }, (_, index) => (
          <Skeleton key={index} className="h-9 w-full" />
        ))}
      </div>
    );
  }

  const { summary, groups, all } = detail;
  if (all.length === 0) {
    return <p className="text-sm text-fg-muted">Belum ada {noun} untuk peserta ini.</p>;
  }

  return (
    <div className="space-y-4">
      <p className="text-sm tabular-nums">{getSummary(summary, monthLabel)}</p>
      {!showAll && groups.length === 0 && <p className="text-sm text-fg-muted">{clear}</p>}
      {showAll ? (
        <Group title={`Semua ${noun}`} items={all} view={view} inAll />
      ) : (
        groups.map((group) => <Group key={group.title} {...group} view={view} />)
      )}
      <Button variant="secondary" size="sm" onClick={() => setShowAll(!showAll)}>
        {showAll ? "Tampilkan yang perlu perhatian" : `Lihat semua ${noun} (${all.length})`}
      </Button>
    </div>
  );
}

function Content({ classItem, row, initialView, month, monthLabel }) {
  const [view, setView] = useState(initialView);
  const whatsApp = getWhatsAppUrl(row.no_hp);
  const result = useParticipantDetail(classItem, row.id_peserta ?? row.id_user, view, month);
  const panel = <Panel key={view} view={view} monthLabel={monthLabel} {...result} />;

  return (
    <>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-fg-muted">
        <span className="min-w-0 break-words">
          {join([row.nama_kelompok, row.email, row.no_hp]) || "Tidak ada kontak"}
        </span>
        {whatsApp && (
          <a
            href={whatsApp}
            target="_blank"
            rel="noreferrer"
            className="inline-flex h-8 items-center gap-1.5 rounded-full border border-line px-3 text-[13px] font-semibold text-fg hover:bg-surface"
          >
            <WhatsappLogoIcon size={16} aria-hidden="true" />
            WhatsApp
          </a>
        )}
      </div>
      {classItem.isHomeroom ? (
        <div className="mt-3">
          <Tabs label="Rincian peserta" tabs={TABS} value={view} onChange={setView}>
            {panel}
          </Tabs>
        </div>
      ) : (
        <div className="mt-4">{panel}</div>
      )}
    </>
  );
}

// row null = tertutup. Modal tetap terpasang supaya fokus kembali ke nama yang diklik.
export default function ParticipantDetail({ classItem, row, view, month, monthLabel, onClose }) {
  return (
    <Modal
      open={row !== null}
      onClose={onClose}
      size="lg"
      title={row?.nama || "Peserta"}
      footer={
        <Button variant="secondary" onClick={onClose}>
          Tutup
        </Button>
      }
    >
      {row && (
        <Content
          classItem={classItem}
          row={row}
          initialView={view}
          month={month}
          monthLabel={monthLabel}
        />
      )}
    </Modal>
  );
}
