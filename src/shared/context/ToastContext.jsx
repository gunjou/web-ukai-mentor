import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";

import Toast from "../ui/Toast";

const ToastContext = createContext(null);
const DURATION = 3000;

export function ToastProvider({ children }) {
  const [toast, setToast] = useState(null);
  const timerRef = useRef(null);

  const hide = useCallback(() => {
    clearTimeout(timerRef.current);
    setToast(null);
  }, []);

  const show = useCallback(
    (type, message, { title, duration = DURATION } = {}) => {
      clearTimeout(timerRef.current);
      setToast({ type, title, message });
      timerRef.current = setTimeout(hide, duration);
    },
    [hide]
  );

  useEffect(() => () => clearTimeout(timerRef.current), []);

  // toast.success(message, { title, duration }), begitu juga error & warning
  const value = useMemo(
    () => ({
      success: (...args) => show("success", ...args),
      error: (...args) => show("error", ...args),
      warning: (...args) => show("warning", ...args),
    }),
    [show]
  );

  return (
    <ToastContext.Provider value={value}>
      {children}
      <Toast
        open={Boolean(toast)}
        type={toast?.type}
        title={toast?.title}
        message={toast?.message}
        onClose={hide}
      />
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) throw new Error("useToast harus digunakan di dalam ToastProvider.");
  return context;
}
