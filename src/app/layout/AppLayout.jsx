import { useEffect, useState } from "react";
import { Outlet } from "react-router-dom";

import { getWaliKelasStatus } from "../../services/profileService";
import PageFrame from "../../shared/ui/PageFrame";
import ThemeButton from "../../shared/ui/ThemeButton";
import AccountMenu from "./AccountMenu";
import NotificationMenu from "./NotificationMenu";
import PasswordModal from "./PasswordModal";
import ProfileModal from "./ProfileModal";
import { NAV_ITEMS } from "./navigation";

export default function AppLayout() {
  const [isWaliKelas, setIsWaliKelas] = useState(false);
  const [modal, setModal] = useState(null);
  const closeModal = () => setModal(null);

  // Menu khusus wali kelas; gagal cek = menu disembunyikan
  useEffect(() => {
    let active = true;

    getWaliKelasStatus()
      .then((result) => active && setIsWaliKelas(result.isWaliKelas))
      .catch(() => active && setIsWaliKelas(false));

    return () => {
      active = false;
    };
  }, []);

  return (
    <PageFrame
      items={NAV_ITEMS.filter((item) => !item.waliKelasOnly || isWaliKelas)}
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
