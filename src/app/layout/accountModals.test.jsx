import { fireEvent, render, screen, waitFor } from "@testing-library/react";

import { getProfile, updatePassword, updateProfile } from "../../shared/services/profileService";
import PasswordModal from "./PasswordModal";
import ProfileModal from "./ProfileModal";

jest.mock("../../shared/services/profileService");
jest.mock("../../shared/context/ToastContext", () => ({
  useToast: () => ({ success: () => {} }),
}));
jest.mock("../../shared/context/AuthContext", () => ({
  useAuth: () => ({ user: { nama: "Ahmad Fauzi" }, updateUser: () => {} }),
}));

// Tiruan svg bawaan CRA memakai format elemen React lama
jest.mock("../../assets/logo-syndrome.svg", () => ({ ReactComponent: () => null }));

// jsdom belum punya showModal/close
beforeAll(() => {
  HTMLDialogElement.prototype.showModal = function showModal() {
    this.open = true;
  };
});

const type = (label, value) =>
  fireEvent.change(screen.getByLabelText(label), { target: { value } });

test("profil: nomor HP yang sudah ada tidak bisa dikosongkan", async () => {
  getProfile.mockResolvedValue({ data: { nama: "Ahmad Fauzi", no_hp: "0812" } });
  updateProfile.mockResolvedValue({});
  const onClose = jest.fn();
  render(<ProfileModal onClose={onClose} />);
  await screen.findByLabelText("Nomor HP");

  const save = screen.getByRole("button", { name: "Simpan" });
  expect(save).toBeDisabled();

  type("Nomor HP", "");
  fireEvent.click(save);
  expect(screen.getByText(/tidak bisa dikosongkan/)).toBeInTheDocument();
  expect(updateProfile).not.toHaveBeenCalled();

  type("Nomor HP", "0813");
  fireEvent.click(save);
  await waitFor(() => expect(onClose).toHaveBeenCalled());
  expect(updateProfile).toHaveBeenCalledWith({ nama: "Ahmad Fauzi", no_hp: "0813" });
});

test("password: error muncul di isian yang salah", async () => {
  updatePassword.mockRejectedValue(new Error("Password lama tidak sesuai"));
  render(<PasswordModal onClose={() => {}} />);
  const submit = screen.getByRole("button", { name: "Ganti Password" });

  type(/^Password lama/, "a");
  type(/^Password baru/, "b");
  type(/^Ulangi password baru/, "c");
  fireEvent.click(submit);
  expect(screen.getByLabelText(/^Ulangi password baru/)).toHaveAccessibleDescription(
    "Belum sama dengan password baru."
  );
  expect(updatePassword).not.toHaveBeenCalled();

  type(/^Ulangi password baru/, "b");
  expect(screen.getByLabelText(/^Ulangi password baru/)).toHaveAccessibleDescription("Sudah sama");
  fireEvent.click(submit);
  await waitFor(() =>
    expect(screen.getByLabelText(/^Password lama/)).toHaveAccessibleDescription(
      "Password lama tidak sesuai"
    )
  );
});
