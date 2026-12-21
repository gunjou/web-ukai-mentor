import { BookOpenIcon, KeyIcon, SignOutIcon, UserIcon } from "@phosphor-icons/react";

import { useAuth } from "../../shared/context/AuthContext";
import Avatar, { getInitials } from "../../shared/ui/Avatar";
import Popover from "../../shared/ui/Popover";

const ITEM =
  "flex h-10 w-full items-center gap-3 rounded-lg px-3 text-sm font-medium hover:bg-surface focus-visible:!outline-offset-[-2px]";

export default function AccountMenu({ onProfile, onPassword, onGuide, onLogout }) {
  const { user } = useAuth();
  const name = user?.nama?.trim() || "Mentor";

  return (
    <Popover
      label={`Akun ${name}`}
      triggerClassName="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-white text-sm font-bold text-brand hover:bg-brand-fg"
      panelClassName="w-72"
      trigger={getInitials(name)}
    >
      {(close) => (
        <>
          <div className="flex items-center gap-3 border-b border-line p-4">
            <Avatar name={name} />
            <div className="min-w-0">
              <p className="break-words text-base font-bold leading-snug">{name}</p>
              {user?.email && (
                <p className="break-words text-[13px] text-fg-subtle">{user.email}</p>
              )}
            </div>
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
              <UserIcon size={18} className="text-fg-subtle" aria-hidden="true" />
              Ubah profil
            </button>
            <button
              type="button"
              className={ITEM}
              onClick={() => {
                close();
                onPassword();
              }}
            >
              <KeyIcon size={18} className="text-fg-subtle" aria-hidden="true" />
              Ganti password
            </button>
            <button
              type="button"
              className={ITEM}
              onClick={() => {
                close();
                onGuide();
              }}
            >
              <BookOpenIcon size={18} className="text-fg-subtle" aria-hidden="true" />
              Panduan
            </button>
          </div>
          <div className="border-t border-line p-2">
            <button
              type="button"
              className={`${ITEM} text-danger-text`}
              onClick={() => {
                close();
                onLogout();
              }}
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
