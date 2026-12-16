import { lazy, Suspense } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import AppLayout from "./app/layout/AppLayout";
import ProtectedRoute from "./features/auth/components/ProtectedRoute";

import TodayPage from "./features/today/pages/TodayPage";
import AttendancePage from "./pages/AttendancePage";
import MentorAttendancePage from "./pages/MentorAttendancePage";
import LoginPage from "./features/auth/pages/LoginPage";
import SchedulePage from "./pages/SchedulePage";
import PesertaPage from "./pages/PesertaPage";
import TryoutArrearsPage from "./pages/TryoutArrearsPage";
import MateriProgressPage from "./pages/MateriProgressPage";
import ScheduleSwapPage from "./pages/ScheduleSwapPage";
import ClassRecapPage from "./pages/ClassRecapPage";

import { AuthProvider, useAuth } from "./features/auth/context/AuthContext";

// Katalog komponen, hanya saat development; tidak ikut terbawa ke hasil build.
const UiPage =
  process.env.NODE_ENV === "development"
    ? lazy(() => import("./features/ui-kit/pages/UiPage"))
    : null;

function RootRedirect() {
  const { isAuthenticated, loading } = useAuth();

  /*
   * Jangan redirect sebelum AuthProvider
   * selesai membaca token dari storage.
   */
  if (loading) {
    return null;
  }

  /*
   * Sudah login → dashboard
   *
   * Belum login → login
   */
  return isAuthenticated ? (
    <Navigate to="/dashboard" replace />
  ) : (
    <Navigate to="/login" replace />
  );
}

function AppRoutes() {
  return (
    <Routes>
      {/* =====================================
          ROOT
          ===================================== */}

      <Route path="/" element={<RootRedirect />} />

      {/* =====================================
          LOGIN
          ===================================== */}

      <Route path="/login" element={<LoginPage />} />

      {UiPage && (
        <Route
          path="/ui/:section?"
          element={
            <Suspense fallback={null}>
              <UiPage />
            </Suspense>
          }
        />
      )}

      {/* =====================================
          PROTECTED DASHBOARD
          ===================================== */}

      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          <Route path="/dashboard" element={<TodayPage />} />

          <Route path="/attendance" element={<AttendancePage />} />

          <Route path="/my-attendance" element={<MentorAttendancePage />} />

          <Route path="/schedules" element={<SchedulePage />} />

          <Route path="/schedule-swaps" element={<ScheduleSwapPage />} />

          <Route path="/participants" element={<PesertaPage />} />

          <Route path="/tryout-arrears" element={<TryoutArrearsPage />} />

          <Route path="/materi-progress" element={<MateriProgressPage />} />

          <Route path="/class-recap" element={<ClassRecapPage />} />
        </Route>
      </Route>

      {/* =====================================
          FALLBACK
          ===================================== */}

      <Route path="*" element={<RootRedirect />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}
