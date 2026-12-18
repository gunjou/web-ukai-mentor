import { Navigate } from "react-router-dom";

import { ReactComponent as Logo } from "../../../assets/logo-syndrome.svg";
import LoginForm from "../components/LoginForm";
import WeekStrip from "../components/WeekStrip";
import { useAuth } from "../../../shared/context/AuthContext";

export default function LoginPage() {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return null;
  }

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <div className="theme-ukai flex min-h-dvh flex-col bg-brand lg:flex-row">
      <header className="flex flex-col gap-6 pt-6 text-white md:gap-12 md:pt-10 lg:w-[64%]">
        <div className="flex items-center gap-3 px-5 sm:px-10">
          <Logo aria-hidden="true" className="h-10 w-10 text-accent" />
          <p className="font-bold leading-tight">
            Syndrome Ukai
            <span className="block text-[13px] font-medium text-brand-fg">
              Mentor
            </span>
          </p>
        </div>

        <h1 className="max-w-[640px] text-balance px-5 text-[28px] font-extrabold leading-tight sm:px-10 md:text-[40px] lg:my-auto xl:text-[52px]">
          Jadwal mengajar dan absensi kelas Anda
        </h1>

        <WeekStrip />
      </header>

      <main className="flex flex-1 flex-col items-center justify-between gap-8 px-5 pb-5 pt-7 text-white sm:px-10 md:pt-14 lg:rounded-tl-[36px] lg:bg-surface lg:px-8 lg:text-fg">
        <div className="w-full max-w-[400px] md:max-w-none lg:my-auto lg:max-w-[380px]">
          <h2 className="mb-4 text-lg font-bold lg:mb-5 lg:text-[28px]">
            Akun mentor
          </h2>

          <LoginForm />

          <p className="mt-4 text-balance text-[13px] text-brand-fg lg:text-fg-subtle">
            Admin dan peserta masuk lewat aplikasi masing-masing.
          </p>
        </div>

        <footer className="text-xs text-brand-fg lg:text-fg-subtle">
          © {new Date().getFullYear()} OutlookProject
        </footer>
      </main>
    </div>
  );
}
