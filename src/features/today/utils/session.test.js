import {
  countParticipants,
  formatDuration,
  getMentorState,
  getPhase,
  getRoster,
  pickSession,
  replaceParticipant,
} from "./session";

const at = (hours, minutes = 0) => hours * 60 + minutes;

function makeSession(mentors, start = "19:00:00", end = "21:30:00") {
  return {
    waktu_mulai_efektif: start,
    waktu_selesai_efektif: end,
    attendance: mentors.map((mentor) => ({ isPrivate: false, mentor })),
  };
}

const none = { check_in_at: null, check_out_at: null };
const checkedIn = { check_in_at: "2026-12-16T19:05:10", check_out_at: null };
const done = { ...checkedIn, check_out_at: "2026-12-16T21:10:00" };

test.each([
  ["sebelum mulai", [none], at(18, 59), "waiting"],
  ["saat mulai", [none], at(19), "check-in"],
  ["satu kelas belum check-in", [checkedIn, none], at(19, 10), "check-in"],
  ["belum 2 jam", [checkedIn], at(21, 4), "teaching"],
  ["sudah 2 jam", [checkedIn], at(21, 5), "check-out"],
  ["lupa check-out", [checkedIn], at(23), "check-out"],
  ["selesai", [done], at(21, 15), "done"],
  ["terlewat", [none], at(22), "missed"],
  ["status gagal dimuat", [null], at(19), "error"],
])("kehadiran mentor: %s", (_, mentors, now, expected) => {
  expect(getMentorState(makeSession(mentors), now).state).toBe(expected);
});

test("check-out dibuka saat sesi selesai bila lebih dulu dari 2 jam", () => {
  const session = makeSession([checkedIn], "19:00:00", "20:30:00");
  expect(getMentorState(session, at(20)).opensAt).toBe(at(20, 30));
});

test("sesi private tidak punya status", () => {
  const session = { ...makeSession([]), attendance: [{ isPrivate: true }] };
  expect(getMentorState(session, at(19)).state).toBe("private");
  expect(countParticipants(session)).toBeNull();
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

test("sesi yang dibuka: berlangsung, berikutnya, lalu terakhir", () => {
  const morning = makeSession([none], "08:00:00", "10:00:00");
  const night = makeSession([none]);
  expect(pickSession([morning, night], at(9))).toBe(morning);
  expect(pickSession([morning, night], at(12))).toBe(night);
  expect(pickSession([morning, night], at(23))).toBe(night);
  const open = makeSession([{ ...checkedIn, check_in_at: "2026-12-16T08:01:00" }], "08:00:00", "10:00:00");
  expect(pickSession([open, night], at(12))).toBe(open);
  expect(getPhase(morning, at(10))).toBe("active");
  expect(formatDuration(at(1, 5))).toBe("1 jam 5 menit");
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
