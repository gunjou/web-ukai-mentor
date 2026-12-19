import { useState } from "react";
import { EyeIcon, EyeSlashIcon } from "@phosphor-icons/react";

import Field from "./Field";

export default function PasswordField({ label, ...props }) {
  const [shown, setShown] = useState(false);
  const Icon = shown ? EyeSlashIcon : EyeIcon;

  return (
    <Field
      label={label}
      type={shown ? "text" : "password"}
      trailing={
        <button
          type="button"
          onClick={() => setShown(!shown)}
          aria-label={`${shown ? "Sembunyikan" : "Lihat"} isian ${label.toLowerCase()}`}
          className="grid h-8 w-8 place-items-center rounded-full text-fg-subtle hover:bg-surface hover:text-fg"
        >
          <Icon size={18} aria-hidden="true" />
        </button>
      }
      {...props}
    />
  );
}
