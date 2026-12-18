import { countParticipants, getRoster, replaceParticipant } from "./roster";

test("sesi private tidak punya hitungan", () => {
  expect(countParticipants({ attendance: [{ isPrivate: true }] })).toBeNull();
});

test("ALPHA bawaan API dihitung belum dicatat", () => {
  const participants = [
    { status_kehadiran: "ALPHA", sudah_absen: false },
    { status_kehadiran: "ALPHA", sudah_absen: true },
    { status_kehadiran: "HADIR", sudah_absen: true },
  ];
  expect(
    countParticipants({ attendance: [{ isPrivate: false, participants }] })
  ).toEqual({ HADIR: 1, IZIN: 0, SAKIT: 0, ALPHA: 1, BELUM: 1 });
});

test("mengubah satu peserta tidak menyentuh kelas lain, kelas gagal dilaporkan", () => {
  const person = (id_jadwal, nama) => ({ id_jadwal, id_peserta: 7, nama, sudah_absen: false });
  const session = {
    classes: [{ nama_kelas: "A" }, { nama_kelas: "B" }, { nama_kelas: "C" }],
    attendance: [
      { isPrivate: false, participants: [person(1, "Sari")] },
      { isPrivate: false, participants: [person(2, "Budi")] },
      { isPrivate: false, participants: null },
    ],
  };
  const changed = replaceParticipant({ sessions: [session] }, person(1), {
    sudah_absen: true,
  });
  const { participants, failed } = getRoster(changed.sessions[0]);

  expect(participants.map((item) => [item.nama, item.className, item.sudah_absen])).toEqual([
    ["Budi", "B", false],
    ["Sari", "A", true],
  ]);
  expect(failed).toEqual(["C"]);
});
