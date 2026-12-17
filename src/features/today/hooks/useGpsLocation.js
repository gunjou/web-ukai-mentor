import { useCallback, useEffect, useState } from "react";

// Batas akurasi sama dengan backend; > APPROXIMATE biasanya izin "lokasi perkiraan".
const MAX_ACCURACY = 300;
const APPROXIMATE_ACCURACY = 500;
const GOOD_ACCURACY = 20;
const SAMPLING_MS = 12000;

const IDLE = { location: null, loading: false, error: "" };

const ERRORS = {
  1: "Izin lokasi ditolak. Izinkan akses lokasi untuk browser ini, lalu ambil ulang.",
  2: "Lokasi tidak tersedia. Aktifkan GPS, lalu ambil ulang.",
  3: "Pengambilan lokasi terlalu lama. Coba ambil ulang.",
};

/*
 * Titik mentor menjadi acuan semua peserta, jadi GPS dipantau beberapa detik dan
 * pembacaan paling presisi yang dipakai. Berjalan selama active, dikosongkan sesudahnya.
 */
export default function useGpsLocation(active) {
  const [state, setState] = useState(IDLE);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!active) return undefined;
    if (!navigator.geolocation) {
      setState({ ...IDLE, error: "Browser tidak mendukung GPS." });
      return undefined;
    }

    setState({ ...IDLE, loading: true });
    let best = null;
    let stopped = false;

    const stop = () => {
      stopped = true;
      navigator.geolocation.clearWatch(watchId);
      clearTimeout(timer);
    };

    const finish = () => {
      if (stopped) return;
      stop();
      if (!best) {
        setState({
          ...IDLE,
          error: "Lokasi tidak terbaca. Aktifkan GPS, lalu ambil ulang.",
        });
      } else if (best.accuracy > MAX_ACCURACY) {
        setState({
          ...IDLE,
          error:
            best.accuracy > APPROXIMATE_ACCURACY
              ? "Browser hanya memberi lokasi perkiraan. Aktifkan Lokasi Akurat untuk browser ini, lalu ambil ulang."
              : "Akurasi GPS terlalu rendah. Pindah ke dekat jendela atau area terbuka, lalu ambil ulang.",
        });
      } else {
        setState({ ...IDLE, location: best });
      }
    };

    const timer = setTimeout(finish, SAMPLING_MS);
    const watchId = navigator.geolocation.watchPosition(
      ({ coords }) => {
        if (stopped || (best && coords.accuracy >= best.accuracy)) return;
        best = {
          latitude: coords.latitude,
          longitude: coords.longitude,
          accuracy: coords.accuracy,
        };
        if (best.accuracy <= GOOD_ACCURACY) finish();
      },
      ({ code }) => {
        // Gangguan setelah ada pembacaan tidak menggagalkan pengambilan
        if (stopped || (best && code !== 1)) return;
        stop();
        setState({ ...IDLE, error: ERRORS[code] ?? ERRORS[2] });
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 }
    );

    return () => {
      stop();
      setState(IDLE);
    };
  }, [active, attempt]);

  const retake = useCallback(() => setAttempt((count) => count + 1), []);

  return { ...state, retake };
}
