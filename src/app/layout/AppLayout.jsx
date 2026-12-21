import { useState } from "react";
import { SignOutIcon } from "@phosphor-icons/react";
import { Outlet, useNavigate } from "react-router-dom";

import { useAuth } from "../../shared/context/AuthContext";
import ConfirmDialog from "../../shared/ui/ConfirmDialog";
import PageFrame from "../../shared/ui/PageFrame";
import ThemeButton from "../../shared/ui/ThemeButton";
import AccountMenu from "./AccountMenu";
import NotificationMenu from "./NotificationMenu";
import PasswordModal from "./PasswordModal";
import ProfileModal from "./ProfileModal";
import { NAV_ITEMS } from "./navigation";

export default function AppLayout() {
  const [modal, setModal] = useState(null);
  const closeModal = () => setModal(null);
  const navigate = useNavigate();
  const { logout } = useAuth();

  function handleLogout() {
    logout();
    navigate("/", { replace: true });
  }

  return (
    <PageFrame
      items={NAV_ITEMS}
      tools={
        <>
          <NotificationMenu />
          <ThemeButton />
          <AccountMenu
            onProfile={() => setModal("profile")}
            onPassword={() => setModal("password")}
            onGuide={() => navigate("/panduan")}
            onLogout={() => setModal("logout")}
          />
        </>
      }
    >
      <Outlet />
      {modal === "profile" && <ProfileModal onClose={closeModal} />}
      {modal === "password" && <PasswordModal onClose={closeModal} />}
      <ConfirmDialog
        open={modal === "logout"}
        onClose={closeModal}
        onConfirm={handleLogout}
        danger
        icon={SignOutIcon}
        title="Keluar dari akun?"
        description="Anda perlu login lagi untuk membuka aplikasi."
        confirmLabel="Keluar"
      />
    </PageFrame>
  );
}
