import { useState } from "react";
import { EyeIcon, EyeSlashIcon } from "@phosphor-icons/react";

import { useToast } from "../../../context/ToastContext";
import Alert from "../../../shared/ui/Alert";
import { useAuth } from "../context/AuthContext";
import { login } from "../services/authService";
import { getLoginErrorMessage } from "../utils/loginError";
import LoginField from "./LoginField";

export default function LoginForm() {
  const toast = useToast();
  const { loginSession } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    if (!email.trim()) {
      setError("Email wajib diisi.");
      return;
    }

    if (!password) {
      setError("Password wajib diisi.");
      return;
    }

    setLoading(true);

    try {
      const response = await login(email.trim(), password);

      if (response?.role !== "mentor") {
        setError("Hanya akun mentor yang dapat masuk.");
        return;
      }

      // LoginPage mengalihkan ke dashboard begitu sesi tersimpan.
      loginSession(response.access_token, {
        id_user: response.id_user,
        nama: response.nama,
        email: response.email,
        role: response.role,
        id_paketkelas: response.id_paketkelas,
        nama_kelas: response.nama_kelas,
      });
      toast.success("Login berhasil.", { title: "Selamat datang" });
    } catch (requestError) {
      console.error("Login error:", requestError);
      setError(getLoginErrorMessage(requestError));
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      {error && <Alert>{error}</Alert>}

      <div className="divide-y divide-line overflow-hidden rounded-xl border-2 border-line bg-card focus-within:border-accent-dark">
        <LoginField
          label="Email"
          type="email"
          autoComplete="username"
          placeholder="nama@email.com"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          disabled={loading}
        />

        <LoginField
          label="Password"
          type={showPassword ? "text" : "password"}
          autoComplete="current-password"
          placeholder="Masukkan password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          disabled={loading}
          trailing={
            <button
              type="button"
              onClick={() => setShowPassword((shown) => !shown)}
              disabled={loading}
              aria-label={
                showPassword ? "Sembunyikan password" : "Lihat password"
              }
              className="-mr-1.5 grid h-10 w-10 shrink-0 place-items-center rounded-full text-fg-subtle hover:bg-surface hover:text-fg"
            >
              {showPassword ? <EyeSlashIcon size={19} /> : <EyeIcon size={19} />}
            </button>
          }
        />

        {/* Outline ke dalam: bingkai memotong yang di luar */}
        <button
          type="submit"
          disabled={loading}
          aria-busy={loading}
          className="block h-14 w-full bg-accent text-base font-bold text-ink hover:bg-accent-hover focus-visible:!outline-offset-[-4px]"
        >
          {loading ? "Memeriksa..." : "Masuk"}
        </button>
      </div>
    </form>
  );
}
