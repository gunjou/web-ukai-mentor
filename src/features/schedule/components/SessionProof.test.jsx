import { fireEvent, render, screen } from "@testing-library/react";

import { getMentorAttendanceStatus } from "../../../shared/services/attendanceService";
import SessionProof from "./SessionProof";

jest.mock("../../../shared/lib/api", () => ({ api: jest.fn() }));
jest.mock("../../../shared/services/attendanceService", () => ({
  getMentorAttendanceStatus: jest.fn(),
}));

// jsdom belum punya showModal/close
beforeAll(() => {
  window.HTMLDialogElement.prototype.showModal = function showModal() {
    this.open = true;
  };
  window.HTMLDialogElement.prototype.close = function close() {
    this.open = false;
  };
});

const session = { classes: [{ id_jadwal: 1, nama_kelas: "Kelas A" }] };

test("gagal dimuat bisa dicoba lagi; belum check-out dan foto rusak diberi keterangan", async () => {
  getMentorAttendanceStatus.mockRejectedValueOnce(new Error("putus"));
  const { container } = render(<SessionProof session={session} />);
  const retry = await screen.findByRole("button", { name: "Coba Lagi" });

  getMentorAttendanceStatus.mockResolvedValueOnce({
    data: {
      check_in_at: "2026-12-03T19:02:00",
      evidence_checkin_url: "https://cdn/in.jpg",
      check_out_at: null,
      evidence_checkout_url: null,
    },
  });
  fireEvent.click(retry);

  fireEvent.click(await screen.findByRole("button", { name: "Lihat foto check-in" }));
  expect(screen.getByAltText("Bukti check-in").getAttribute("src")).toBe("https://cdn/in.jpg");
  fireEvent.click(screen.getByRole("button", { name: "Tutup" }));
  expect(screen.queryByAltText("Bukti check-in")).toBeNull();
  expect(screen.getByText("19.02 WIB")).toBeTruthy();
  expect(screen.getByText("Belum check-out")).toBeTruthy();

  fireEvent.error(container.querySelector("img"));
  fireEvent.click(screen.getByRole("button", { name: "Muat ulang foto check-in" }));
  expect(screen.getByRole("button", { name: "Lihat foto check-in" })).toBeTruthy();
});
