import { fireEvent, render, screen } from "@testing-library/react";

import AppLayout from "./AppLayout";

const mockLogout = jest.fn();

// Jest bawaan CRA belum bisa memuat react-router 7
jest.mock("react-router-dom", () => ({
  Outlet: () => null,
  useNavigate: () => () => {},
}));
jest.mock("./navigation", () => ({ NAV_ITEMS: [] }));
jest.mock("../../shared/ui/PageFrame", () => ({ tools, children }) => (
  <>
    {tools}
    {children}
  </>
));
// Tiruan svg bawaan CRA memakai format elemen React lama
jest.mock("../../assets/logo-syndrome.svg", () => ({ ReactComponent: () => null }));
jest.mock("./NotificationMenu", () => () => null);
jest.mock("../../shared/ui/ThemeButton", () => () => null);
jest.mock("../../shared/context/AuthContext", () => ({
  useAuth: () => ({ user: { nama: "Ahmad Fauzi" }, logout: mockLogout }),
}));

// jsdom belum punya showModal/close
beforeAll(() => {
  HTMLDialogElement.prototype.showModal = function showModal() {
    this.open = true;
  };
  HTMLDialogElement.prototype.close = function close() {
    this.open = false;
  };
});

function openConfirm() {
  fireEvent.click(screen.getByRole("button", { name: "Akun Ahmad Fauzi" }));
  fireEvent.click(screen.getByRole("button", { name: "Keluar" }));
}

test("keluar hanya setelah dikonfirmasi", () => {
  render(<AppLayout />);

  openConfirm();
  expect(screen.getByRole("dialog", { name: "Keluar dari akun?" })).toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "Batal" }));
  expect(mockLogout).not.toHaveBeenCalled();

  openConfirm();
  fireEvent.click(screen.getByRole("button", { name: "Keluar" }));
  expect(mockLogout).toHaveBeenCalledTimes(1);
});
