const MESSAGES = {
  401: "Email atau password salah.",
  403: "Akun Anda tidak memiliki akses ke sistem ini.",
  422: "Email atau password tidak valid.",
  429: "Terlalu banyak percobaan login. Silakan coba lagi beberapa saat.",
};

export function getLoginErrorMessage(error) {
  if (error?.isNetworkError) {
    return "Tidak dapat terhubung ke server. Periksa koneksi internet Anda.";
  }

  if (error?.status >= 500) {
    return "Terjadi gangguan pada server. Silakan coba lagi.";
  }

  return (
    MESSAGES[error?.status] ||
    "Login gagal. Silakan periksa data login Anda dan coba lagi."
  );
}
