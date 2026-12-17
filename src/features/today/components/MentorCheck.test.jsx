import { act, fireEvent, render, screen } from "@testing-library/react";

import MentorCheck from "./MentorCheck";

const session = {
  type_pertemuan: "OFFLINE",
  waktu_mulai_efektif: "19:00:00",
  waktu_selesai_efektif: "21:30:00",
  classes: [{ id_jadwal: 1 }],
};
let gps;

beforeEach(() => {
  jest.useFakeTimers();
  // jsdom belum punya showModal/close, geolocation, kamera, dan URL blob
  HTMLDialogElement.prototype.showModal = function showModal() {
    this.open = true;
  };
  HTMLDialogElement.prototype.close = function close() {
    this.open = false;
  };
  navigator.geolocation = {
    watchPosition: jest.fn((onRead, onError) => {
      gps = { read: (accuracy) => onRead({ coords: { latitude: 1, longitude: 2, accuracy } }), onError };
      return 1;
    }),
    clearWatch: jest.fn(),
  };
});

afterEach(() => {
  jest.useRealTimers();
  delete navigator.geolocation;
  delete navigator.mediaDevices;
});

function setup(props) {
  const onCheck = jest.fn().mockResolvedValue();
  render(
    <MentorCheck
      mentor={{ state: "check-in" }}
      session={{ ...session, ...props }}
      onStart={() => {}}
      onCheck={onCheck}
    />
  );
  fireEvent.click(screen.getByRole("button", { name: "Check-in" }));
  return onCheck;
}

test("online langsung tercatat tanpa modal", async () => {
  const onCheck = setup({ type_pertemuan: "ONLINE" });
  expect(onCheck).toHaveBeenCalledWith("check-in", undefined);
  expect(screen.queryByRole("dialog")).toBeNull();
  await act(async () => {});
});

test("offline: memakai GPS terbaik, menolak yang tidak akurat, dan wajib foto", () => {
  setup();
  act(() => {
    gps.read(800);
    jest.advanceTimersByTime(12000);
  });
  expect(screen.getByRole("alert").textContent).toMatch(/lokasi perkiraan/);

  fireEvent.click(screen.getByRole("button", { name: "Ambil Ulang" }));
  act(() => {
    gps.read(80);
    gps.read(15);
  });
  expect(screen.getByText(/±15 m/)).toBeTruthy();

  const dialog = screen.getByRole("dialog");
  const submit = [...dialog.querySelectorAll("footer button")].pop();
  expect(submit.disabled).toBe(true);
});

test("kamera dimatikan bila modal ditutup saat izin masih ditanyakan", async () => {
  const stop = jest.fn();
  let allow;
  navigator.mediaDevices = {
    getUserMedia: () => new Promise((resolve) => (allow = resolve)),
  };
  setup();
  fireEvent.click(screen.getByRole("button", { name: "Buka Kamera" }));
  fireEvent.click(screen.getByRole("button", { name: "Batal" }));
  await act(async () => allow({ getTracks: () => [{ stop }] }));
  expect(stop).toHaveBeenCalled();
});

test("pratinjau dicerminkan hanya untuk kamera depan", async () => {
  const getUserMedia = jest.fn(async ({ video }) => {
    const track = {
      stop: () => {},
      label: "",
      getSettings: () => ({ facingMode: video.facingMode.ideal }),
    };
    return { getTracks: () => [track], getVideoTracks: () => [track] };
  });
  navigator.mediaDevices = {
    getUserMedia,
    enumerateDevices: async () => [{ kind: "videoinput" }, { kind: "videoinput" }],
  };
  setup();
  await act(async () => {
    fireEvent.click(screen.getByRole("button", { name: "Buka Kamera" }));
  });
  const video = document.querySelector("video");
  expect(video.className).not.toMatch(/-scale-x-100/);

  fireEvent.loadedData(video);
  await act(async () => {
    fireEvent.click(screen.getByRole("button", { name: "Ganti Kamera" }));
  });
  expect(video.className).toMatch(/-scale-x-100/);
});
