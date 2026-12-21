import { lazy, Suspense } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import AppLayout from "./layout/AppLayout";
import ProtectedRoute from "../features/auth/components/ProtectedRoute";

import TodayPage from "../features/today/pages/TodayPage";
import LoginPage from "../features/auth/pages/LoginPage";
import SchedulePage from "../features/schedule/pages/SchedulePage";
import ClassesPage from "../features/classes/pages/ClassesPage";
import SwapPage from "../features/schedule/pages/SwapPage";
import GuidePage from "../features/guide/pages/GuidePage";

import { AuthProvider, useAuth } from "../shared/context/AuthContext";

// Katalog komponen, hanya saat development; tidak ikut terbawa ke hasil build.
const UiPage =
  process.env.NODE_ENV === "development"
    ? lazy(() => import("../features/ui-kit/pages/UiPage"))
    : null;

// Sudah login → Hari Ini, belum → login. Menunggu AuthProvider selesai membaca storage.
function RootRedirect() {
  const { isAuthenticated, loading } = useAuth();
  if (loading) return null;
  return <Navigate to={isAuthenticated ? "/dashboard" : "/login"} replace />;
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<RootRedirect />} />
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
      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          <Route path="/dashboard" element={<TodayPage />} />
          <Route path="/schedules" element={<SchedulePage />} />
          <Route path="/schedule-swaps" element={<SwapPage />} />
          <Route path="/classes/:classId?" element={<ClassesPage />} />
          <Route path="/panduan" element={<GuidePage />} />
        </Route>
      </Route>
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
