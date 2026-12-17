import { useState } from "react";
import { Outlet } from "react-router-dom";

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
          />
        </>
      }
    >
      <Outlet />
      {modal === "profile" && <ProfileModal onClose={closeModal} />}
      {modal === "password" && <PasswordModal onClose={closeModal} />}
    </PageFrame>
  );
}
