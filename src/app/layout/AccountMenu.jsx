import { KeyIcon, SignOutIcon, UserIcon } from "@phosphor-icons/react";
import { useNavigate } from "react-router-dom";

import { useAuth } from "../../features/auth/context/AuthContext";
import Popover from "../../shared/ui/Popover";

const ITEM =
  "flex h-10 w-full items-center gap-3 rounded-lg px-3 text-sm font-medium hover:bg-surface focus-visible:!outline-offset-[-2px]";

function getInitials(name) {
  const words = name.trim().split(/\s+/);
  const letters =
    words.length > 1 ? words[0][0] + words.at(-1)[0] : name.trim().slice(0, 2);

  return letters.toUpperCase();
}

export default function AccountMenu({ onProfile, onPassword }) {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const name = user?.nama?.trim() || "Mentor";

  function handleLogout() {
    logout();
    navigate("/", { replace: true });
  }

  return (
    <Popover
      label={`Akun ${name}`}
      triggerClassName="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-white text-sm font-bold text-brand hover:bg-brand-fg"
      panelClassName="w-64"
      trigger={getInitials(name)}
    >
      {(close) => (
        <>
          <div className="border-b border-line px-5 py-4">
            <p className="break-words text-sm font-bold">{name}</p>
            {user?.email && (
              <p className="truncate text-[13px] text-fg-subtle">{user.email}</p>
            )}
          </div>
          <div className="p-2">
            <button
              type="button"
              className={ITEM}
              onClick={() => {
                close();
                onProfile();
              }}
            >
              <UserIcon size={18} aria-hidden="true" />
              Profil
            </button>
            <button
              type="button"
              className={ITEM}
              onClick={() => {
                close();
                onPassword();
              }}
            >
              <KeyIcon size={18} aria-hidden="true" />
              Ganti password
            </button>
          </div>
          <div className="border-t border-line p-2">
            <button
              type="button"
              className={`${ITEM} text-danger-text`}
              onClick={handleLogout}
            >
              <SignOutIcon size={18} aria-hidden="true" />
              Keluar
            </button>
          </div>
        </>
      )}
    </Popover>
  );
}
