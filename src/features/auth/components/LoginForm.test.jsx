import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { ToastProvider } from "../../../shared/context/ToastContext";
import { AuthProvider } from "../../../shared/context/AuthContext";
import { login } from "../services/authService";
import LoginForm from "./LoginForm";

jest.mock("../services/authService");

async function submitLogin() {
  render(
    <ToastProvider>
      <AuthProvider>
        <LoginForm />
      </AuthProvider>
    </ToastProvider>
  );
  userEvent.type(screen.getByLabelText("Email"), " mentor@contoh.id ");
  userEvent.type(screen.getByLabelText("Password"), "rahasia");
  userEvent.click(screen.getByRole("button", { name: "Masuk" }));
}

beforeEach(() => localStorage.clear());

test("mentor masuk dan sesinya tersimpan", async () => {
  login.mockResolvedValue({ access_token: "t1", role: "mentor", nama: "A" });
  await submitLogin();

  await screen.findByText("Login berhasil.");
  expect(login).toHaveBeenCalledWith("mentor@contoh.id", "rahasia");
  expect(localStorage.getItem("attendance_access_token")).toBe("t1");
});

test("akun selain mentor ditolak tanpa menyimpan sesi", async () => {
  login.mockResolvedValue({ access_token: "t1", role: "peserta" });
  await submitLogin();

  await screen.findByText("Hanya akun mentor yang dapat masuk.");
  expect(localStorage.getItem("attendance_access_token")).toBeNull();
});

test.each([
  [{ status: 401 }, "Email atau password salah."],
  [{ status: 503 }, "Terjadi gangguan pada server. Silakan coba lagi."],
  [
    { isNetworkError: true },
    "Tidak dapat terhubung ke server. Periksa koneksi internet Anda.",
  ],
])("error %j menampilkan pesan yang sesuai", async (error, message) => {
  jest.spyOn(console, "error").mockImplementation(() => {});
  login.mockRejectedValue(error);
  await submitLogin();

  await screen.findByText(message);
});
