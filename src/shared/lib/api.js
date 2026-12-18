import { clearAuthSession, getAccessToken } from "./auth";

const API_URL = process.env.REACT_APP_API_URL;

function toError(message, props) {
  return Object.assign(new Error(message), props);
}

// Token dipasang otomatis. 401 di luar login → sesi dihapus dan event auth:unauthorized dikirim.
export async function api(endpoint, options = {}) {
  const token = getAccessToken();
  const headers = {
    ...(options.body instanceof FormData ? {} : { "Content-Type": "application/json" }),
    ...options.headers,
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };

  let response;
  try {
    response = await fetch(`${API_URL}${endpoint}`, { ...options, headers });
  } catch (error) {
    throw toError("Tidak dapat terhubung ke server.", {
      isNetworkError: true,
      originalError: error,
    });
  }

  // Download file (mis. PDF); error tetap dibaca sebagai JSON di bawah
  if (response.ok && options.responseType === "blob") return response.blob();

  const data = await response.json().catch(() => null);
  const message = data?.message || data?.msg;

  if (response.status === 401) {
    if (endpoint !== "/auth/login") {
      clearAuthSession();
      window.dispatchEvent(new CustomEvent("auth:unauthorized"));
    }
    throw toError(message || "Unauthorized", { status: 401, data, isUnauthorized: true });
  }
  if (!response.ok) {
    throw toError(message || "Terjadi kesalahan pada server.", {
      status: response.status,
      data,
    });
  }
  return data;
}
