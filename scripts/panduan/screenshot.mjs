/*
 * Membuat ulang semua gambar Panduan: npm run panduan
 * Menjalankan aplikasi di port sendiri lalu mengendalikan Chrome headless lewat CDP.
 * shortcut: lokasi Chrome bawaan khusus macOS, isi CHROME_PATH di sistem lain.
 */
import { spawn } from "node:child_process";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

const PORT = 3217;
const ORIGIN = `http://localhost:${PORT}`;
const ROOT = new URL("../../", import.meta.url);
const IMAGES = new URL("public/guide-images/", ROOT);
const CHROME =
  process.env.CHROME_PATH ??
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";

// Setiap adegan diambil di kedua ukuran; nama filenya berakhiran -hp dan -laptop
const VIEWS = {
  hp: { width: 390, height: 780, deviceScaleFactor: 2, mobile: true },
  laptop: { width: 1280, height: 800, deviceScaleFactor: 1.5, mobile: false },
};

// Teks kartu sesi di Jadwal, tanpa spasi pemisah
const UPCOMING = "19.00–21.00OFFLINEKelas Contoh AFarmakologi Dasar";
const MY_OPTION = "Kam, 14 Jan 2027, 19.00–21.00 WIB · Kelas Contoh A";

// Tiap adegan mulai dari halaman yang dimuat ulang. shot(nama, tombol yang ditandai).
// Tombol di dalam grup ditulis "Nama grup > Tombol".
const ACCOUNT = "Akun Mentor Contoh";

const SCENES = [
  {
    path: "/dashboard?keadaan=dua-sesi",
    async run({ shot }) {
      // Teks tombol sesi: jam, kelas, dan status tanpa spasi pemisah
      await shot("pilih-sesi-1", "15.00Kelas Contoh BBelum check-out");
    },
  },
  {
    path: "/dashboard?keadaan=check-out",
    async run({ click, shot }) {
      await shot("check-out-1", "Check-out");
      await click("Check-out");
      await click("Buka Kamera");
      await click("Ambil Foto");
      await shot("check-out-2", "Check-out");
    },
  },
  {
    path: "/dashboard",
    async run({ click, shot }) {
      await shot("absen-mentor-1", "Check-in");
      await click("Check-in");
      await click("Buka Kamera");
      await click("Ambil Foto");
      await shot("absen-mentor-2", "Check-in");
    },
  },
  {
    path: "/dashboard",
    async run({ click, shot }) {
      await shot("absen-peserta-1", "Kehadiran Peserta A > Hadir");
      await click("Kehadiran Peserta A > Hadir");
      await click("Kehadiran Peserta B > Izin");
      await shot("absen-peserta-2", "Hapus catatan Peserta A");
    },
  },
  {
    path: "/dashboard",
    async run({ click, fill, shot }) {
      await shot("materi-1", "Tambah Materi");
      await click("Tambah Materi");
      await fill("url", "https://drive.google.com/contoh-materi");
      await shot("materi-2", "Simpan");
    },
  },
  {
    path: "/schedules",
    async run({ click, shot }) {
      await shot("jadwal-1", "Kamis, 14 Januari, 1 sesi");
      await click("Kamis, 14 Januari, 1 sesi");
      await shot("jadwal-2", UPCOMING);
    },
  },
  {
    path: "/schedules",
    async run({ click, fill, shot }) {
      await click("Kamis, 14 Januari, 1 sesi");
      await click(UPCOMING);
      await shot("jadwal-ulang-1", "Jadwalkan Ulang");
      await click("Jadwalkan Ulang");
      await fill("date", "2027-01-16");
      await shot("jadwal-ulang-2", "Simpan");
    },
  },
  {
    path: "/schedules",
    async run({ click, shot }) {
      await click("Jumat, 8 Januari, 1 sesi, sudah terlaksana");
      await click(`${UPCOMING}Terlaksana`);
      await shot("sesi-lewat-1", "Lihat Peserta");
      await click("Lihat Peserta");
      await shot("sesi-lewat-2", "Kehadiran Peserta C > Hadir");
    },
  },
  {
    path: "/schedules?keadaan=wali-kelas",
    async run({ shot }) {
      await shot("pdf-perwalian-1", "PDF Kelas Perwalian");
    },
  },
  {
    path: "/schedule-swaps",
    async run({ click, shot }) {
      await shot("tukar-1", "Ajukan");
      await click("Ajukan");
      await click("Pilih jadwal");
      await click(MY_OPTION);
      await click("Sab, 16 Jan 2027, 19.00–21.00 WIBMentor LainFarmasi Klinis");
      await shot("tukar-2", "Kirim Permintaan");
    },
  },
  {
    path: "/schedule-swaps",
    async run({ click, shot }) {
      await click("Ajukan");
      await shot("pindah-1", "Jenis permintaan > Pindah");
      await click("Jenis permintaan > Pindah");
      await click("Pilih jadwal");
      await click(MY_OPTION);
      await click("Mentor Lain");
      await shot("pindah-2", "Kirim Permintaan");
    },
  },
  {
    path: "/schedule-swaps?keadaan=permintaan",
    async run({ click, shot }) {
      await shot("jawab-1", "Terima");
      await click("Terima");
      await shot("jawab-2", "Terima");
    },
  },
  {
    path: "/schedule-swaps?keadaan=permintaan",
    async run({ click, shot }) {
      await shot("batal-1", "Arah permintaan > Terkirim");
      await click("Arah permintaan > Terkirim");
      await shot("batal-2", "Batalkan Permintaan");
    },
  },
  {
    path: "/classes",
    async run({ shot }) {
      await shot("kelas-1", "Jenis > Kelompok");
      await shot("kelas-2", "Kelas Contoh A");
    },
  },
  {
    path: "/classes?keadaan=wali-kelas",
    async run({ click, shot }) {
      await shot("rekap-1", "Kelas Contoh A");
      await click("Kelas Contoh A");
      await shot("rekap-2", "Unduh Rekap PDF");
      await shot("rincian-1", "Peserta C");
      await click("Peserta C");
      await shot("rincian-2", "Lihat semua sesi (4)");
    },
  },
  {
    path: "/classes?keadaan=wali-kelas",
    async run({ click, shot }) {
      await click("Kelas Contoh A");
      // Judul tab memuat versi pendek (HP) dan panjang (laptop)
      await click("SesiSesi");
      await shot("sesi-belum-1", "Hanya yang belum dicatat");
    },
  },
  {
    path: "/classes?keadaan=wali-kelas",
    async run({ click, shot }) {
      await shot("progress-1", "Progress Materi");
      await click("Progress Materi");
      await shot("progress-2", "TryoutTunggakan Tryout");
    },
  },
  {
    path: "/login?keadaan=belum-masuk",
    async run({ click, fill, shot }) {
      await click("Lihat password"); // menunggu form tampil
      await click("Sembunyikan password");
      await fill("email", "mentor@example.com");
      await fill("password", "contoh123");
      await shot("login-1", "Masuk");
      await click("Masuk");
      await sleep(500); // menunggu pesan gagal
      await shot("gagal-login-1", "Lihat password");
    },
  },
  {
    path: "/dashboard?keadaan=lokasi-ditolak",
    async run({ click, shot }) {
      await click("Check-in");
      await sleep(500); // menunggu pesan gagal
      await shot("lokasi-ditolak-1", "Ambil Ulang");
    },
  },
  {
    path: "/dashboard?keadaan=kamera-ditolak",
    async run({ click, shot }) {
      await click("Check-in");
      await click("Buka Kamera");
      await sleep(500); // menunggu pesan gagal
      await shot("kamera-ditolak-1", "Buka Kamera");
    },
  },
  {
    path: "/dashboard",
    async run({ click, fill, shot }) {
      await shot("akun-1", ACCOUNT);
      await click(ACCOUNT);
      await shot("profil-1", "Ubah profil");
      await click("Ubah profil");
      await click("Nomor HP"); // menunggu profil dimuat
      await fill("tel", "080000000009");
      await shot("profil-2", "Simpan");
    },
  },
  {
    path: "/dashboard",
    async run({ click, shot }) {
      await click(ACCOUNT);
      await shot("password-1", "Ganti password");
      await click("Ganti password");
      await shot("password-2", "Ganti Password");
    },
  },
  {
    path: "/dashboard",
    async run({ click, shot }) {
      await click(ACCOUNT);
      await shot("keluar-1", "Keluar");
      await click("Keluar");
      await shot("keluar-2", "Keluar");
    },
  },
];

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function waitForServer(server) {
  for (let i = 0; i < 120; i += 1) {
    if (server.exitCode !== null) throw new Error("Server aplikasi berhenti.");
    const ready = await fetch(ORIGIN).then((res) => res.ok, () => false);
    if (ready) return;
    await sleep(500);
  }
  throw new Error("Server aplikasi tidak siap dalam 60 detik.");
}

function getDebuggerUrl(chrome) {
  return new Promise((resolve, reject) => {
    let output = "";
    chrome.stderr.on("data", (chunk) => {
      output += chunk;
      const url = output.match(/ws:\/\/\S+/)?.[0];
      if (url) resolve(url);
    });
    chrome.on("error", reject);
    chrome.on("exit", () => reject(new Error(`Chrome berhenti.\n${output}`)));
  });
}

async function openPage(debuggerUrl) {
  const socket = new WebSocket(debuggerUrl);
  await new Promise((resolve, reject) => {
    socket.onopen = resolve;
    socket.onerror = () => reject(new Error("Tidak bisa terhubung ke Chrome."));
  });
  const pending = new Map();
  let lastId = 0;
  let sessionId;
  socket.onmessage = ({ data }) => {
    const { id, result, error } = JSON.parse(data);
    if (!pending.has(id)) return;
    const { resolve, reject } = pending.get(id);
    pending.delete(id);
    if (error) reject(new Error(error.message));
    else resolve(result);
  };
  const send = (method, params = {}) =>
    new Promise((resolve, reject) => {
      lastId += 1;
      pending.set(lastId, { resolve, reject });
      setTimeout(() => reject(new Error(`Chrome tidak menjawab: ${method}`)), 30000);
      socket.send(JSON.stringify({ id: lastId, method, params, sessionId }));
    });

  const { targetId } = await send("Target.createTarget", { url: "about:blank" });
  ({ sessionId } = await send("Target.attachToTarget", { targetId, flatten: true }));
  return send;
}

// Berjalan di halaman: menunggu tombol tampil dan aktif, lalu menandai atau mengekliknya.
async function useButton(label, action) {
  for (let i = 0; i < 150; i += 1) {
    const [name, group] = label.split(" > ").reverse();
    // Jendela di dalam jendela: yang terakhir berada paling atas
    const page = [...document.querySelectorAll("dialog[open]")].at(-1) ?? document;
    const scope = group ? page.querySelector(`[aria-label="${group}"]`) : page;
    const button = [...(scope?.querySelectorAll("button, label, a, [role=option]") ?? [])].find(
      (item) =>
        (item.getAttribute("aria-label") ?? item.textContent).trim() === name &&
        item.getClientRects().length > 0 &&
        !item.disabled
    );
    if (button) {
      if (action === "click") button.click();
      else if (action === "unmark") button.style.outline = "";
      else {
        // Cincin fokus juga biru dan terbaca seperti tanda kedua
        document.activeElement?.blur();
        // Toast menutupi isi halaman, jadi ditunggu sampai hilang
        while (document.querySelector("[popover][role=status]")) {
          await new Promise((resolve) => setTimeout(resolve, 100));
        }
        const { top, bottom } = button.getBoundingClientRect();
        if (top < 0 || bottom > window.innerHeight) {
          button.scrollIntoView({ block: "center" });
        }
        if (button.matches("label")) button.style.borderRadius = "999px";
        button.style.outline = "4px solid #1c80f0";
        // Tab tidak punya jarak dalam: tanda di sisi dalam menutupi hurufnya
        if (button.role === "tab") button.parentElement.style.overflow = "visible";
        // Tombol yang menempel ke tepi kartu ditandai di sisi dalam supaya tidak terpotong
        const card = button.closest(
          button.role === "tab"
            ? ".overflow-hidden"
            : ".overflow-hidden, .overflow-x-auto, .overflow-y-auto"
        );
        const edge = card?.getBoundingClientRect();
        const box = button.getBoundingClientRect();
        const isClipped =
          edge &&
          Math.min(
            box.left - edge.left,
            edge.right - box.right,
            box.top - edge.top,
            edge.bottom - box.bottom
          ) < 7;
        button.style.outlineOffset = isClipped ? "-4px" : "3px";
        // Menu katalog hanya ada saat development, mentor tidak melihatnya
        document
          .querySelectorAll('a[href="/ui"]')
          .forEach((link) => link.style.setProperty("display", "none"));
        await document.fonts.ready;
        // Gambar lazy di luar layar tidak pernah dimuat, jadi tidak ditunggu
        await Promise.all(
          [...document.images]
            .filter((image) => image.loading !== "lazy")
            .map((image) => image.decode().catch(() => {}))
        );
      }
      return;
    }
    await new Promise((resolve) => setTimeout(resolve, 100));
  }
  throw new Error(`Tombol "${label}" tidak ditemukan atau tidak aktif.`);
}

// Berjalan di halaman: mengisi input lewat setter bawaan supaya React membaca nilainya.
function fillInput(type, value) {
  const page = [...document.querySelectorAll("dialog[open]")].at(-1) ?? document;
  const input = page.querySelector(`input[type="${type}"]`);
  Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(input, value);
  input.dispatchEvent(new Event("input", { bubbles: true }));
}

async function takeScreenshots(send) {
  const evaluate = async (expression) => {
    const { result, exceptionDetails } = await send("Runtime.evaluate", {
      expression,
      awaitPromise: true,
      returnByValue: true,
    });
    if (exceptionDetails) {
      throw new Error(exceptionDetails.exception?.description ?? exceptionDetails.text);
    }
    return result.value;
  };
  const button = (label, action) =>
    evaluate(`(${useButton})(${JSON.stringify(label)}, ${JSON.stringify(action)})`);

  await send("Page.enable");
  await send("Emulation.setEmulatedMedia", {
    features: [{ name: "prefers-reduced-motion", value: "reduce" }],
  });
  await send("Page.addScriptToEvaluateOnNewDocument", {
    source: await readFile(new URL("mock.js", import.meta.url), "utf8"),
  });

  const jobs = Object.entries(VIEWS).flatMap(([view, metrics]) =>
    // Satu halaman saja: npm run panduan -- /login
    SCENES.filter(({ path }) => path.startsWith(process.argv[2] ?? "/")).map((scene) => ({
      ...scene,
      view,
      metrics,
    }))
  );
  const images = [];
  for (const { path, run, view, metrics } of jobs) {
    await send("Emulation.setDeviceMetricsOverride", metrics);
    await send("Page.navigate", { url: ORIGIN + path });
    await run({
      click: (label) => button(label, "click"),
      fill: (type, value) =>
        evaluate(`(${fillInput})(${JSON.stringify(type)}, ${JSON.stringify(value)})`),
      shot: async (name, label) => {
        await button(label, "mark");
        await sleep(300);
        const { data } = await send("Page.captureScreenshot", {
          format: "webp",
          quality: 80,
        });
        images.push([`${name}-${view}.webp`, Buffer.from(data, "base64")]);
        await button(label, "unmark");
      },
    });
    const unmocked = await evaluate("window.unmocked");
    if (unmocked.length > 0) {
      throw new Error(`Belum ada di mock.js:\n${unmocked.join("\n")}`);
    }
  }
  // Disimpan terakhir: server memuat ulang halaman setiap isi public/ berubah
  for (const [name, data] of images) {
    await writeFile(new URL(name, IMAGES), data);
    console.log(`✓ ${name}`);
  }
}

const profile = await mkdtemp(join(tmpdir(), "panduan-"));
const server = spawn(
  process.execPath,
  ["node_modules/react-scripts/scripts/start.js"],
  {
    cwd: ROOT,
    env: { ...process.env, PORT: String(PORT), BROWSER: "none" },
    stdio: ["ignore", "ignore", "inherit"],
  }
);
const chrome = spawn(
  CHROME,
  [
    "--headless=new",
    "--remote-debugging-port=0",
    "--no-first-run",
    "--hide-scrollbars",
    `--user-data-dir=${profile}`,
    // Pengaman kedua selain fetch tiruan: hanya aplikasi dan font yang bisa dibuka
    "--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE localhost, EXCLUDE fonts.googleapis.com, EXCLUDE fonts.gstatic.com",
  ],
  { stdio: ["ignore", "ignore", "pipe"] }
);

try {
  const [debuggerUrl] = await Promise.all([
    getDebuggerUrl(chrome),
    waitForServer(server),
  ]);
  await takeScreenshots(await openPage(debuggerUrl));
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
} finally {
  server.kill();
  if (chrome.exitCode === null && chrome.pid) {
    const closed = new Promise((resolve) => chrome.once("exit", resolve));
    chrome.kill();
    await closed;
  }
  await rm(profile, { recursive: true, force: true, maxRetries: 5 });
}
process.exit();
