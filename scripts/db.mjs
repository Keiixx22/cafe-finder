/**
 * Kelola instance PostgreSQL lokal khusus project (tanpa menyentuh service
 * PostgreSQL sistem).
 *
 *   node scripts/db.mjs start   -> inisialisasi (jika perlu) + jalankan server
 *   node scripts/db.mjs stop    -> hentikan server
 *   node scripts/db.mjs status  -> cek status server
 *
 * Data tersimpan di folder `.pgdata` (di-gitignore), listen di 127.0.0.1:55432,
 * user `postgres` / password `postgres`, database `ruangkafe`.
 */
import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DATA_DIR = path.join(ROOT, ".pgdata");
const LOG_FILE = path.join(DATA_DIR, "server.log");
const PORT = Number(process.env.LOCAL_PG_PORT || 55432);
const HOST = "127.0.0.1";
const DB_NAME = process.env.LOCAL_PG_DB || "ruangkafe";
const PG_USER = "postgres";
const PG_PASSWORD = "postgres";

function findPgBin() {
  const candidates = [];

  if (process.env.PG_BIN) candidates.push(process.env.PG_BIN);

  if (process.platform === "win32") {
    const base = "C:\\Program Files\\PostgreSQL";
    if (existsSync(base)) {
      const versions = readdirSync(base, { withFileTypes: true })
        .filter((entry) => entry.isDirectory())
        .map((entry) => entry.name)
        .sort((a, b) => Number(b) - Number(a));
      for (const version of versions) {
        candidates.push(path.join(base, version, "bin"));
      }
    }
  } else {
    candidates.push("/usr/lib/postgresql/19/bin", "/usr/local/pgsql/bin");
  }

  for (const dir of candidates) {
    const exe = process.platform === "win32" ? "pg_ctl.exe" : "pg_ctl";
    if (existsSync(path.join(dir, exe))) return dir;
  }
  throw new Error(
    "Binary PostgreSQL tidak ditemukan. Set environment variable PG_BIN ke folder bin PostgreSQL."
  );
}

const PG_BIN = findPgBin();
const bin = (name) => path.join(PG_BIN, process.platform === "win32" ? `${name}.exe` : name);

function run(name, args, options = {}) {
  return execFileSync(bin(name), args, {
    cwd: ROOT,
    stdio: options.stdio || "pipe",
    encoding: "utf8",
    env: { ...process.env, PGPASSWORD: PG_PASSWORD, ...(options.env || {}) },
  });
}

function isInitialised() {
  return existsSync(path.join(DATA_DIR, "PG_VERSION"));
}

function isRunning() {
  const result = spawnSync(bin("pg_ctl"), ["-D", DATA_DIR, "status"], {
    encoding: "utf8",
  });
  return result.status === 0;
}

function initialise() {
  if (isInitialised()) return;
  console.log(`[db] Inisialisasi cluster PostgreSQL di ${DATA_DIR} ...`);
  mkdirSync(DATA_DIR, { recursive: true });

  // initdb membaca password dari file (di luar folder data agar folder kosong);
  // hapus segera setelah selesai.
  const pwFile = path.join(ROOT, ".pgdata-initpw.tmp");
  writeFileSync(pwFile, PG_PASSWORD, "utf8");
  try {
    run("initdb", [
      "-D",
      DATA_DIR,
      "-U",
      PG_USER,
      "-E",
      "UTF8",
      "--locale=C",
      "--auth-local=scram-sha-256",
      "--auth-host=scram-sha-256",
      `--pwfile=${pwFile}`,
    ]);
  } finally {
    rmSync(pwFile, { force: true });
  }
}

function ensureDatabase() {
  const exists = run("psql", [
    "-h",
    HOST,
    "-p",
    String(PORT),
    "-U",
    PG_USER,
    "-d",
    "postgres",
    "-tAc",
    `SELECT 1 FROM pg_database WHERE datname='${DB_NAME}'`,
  ]).trim();

  if (exists !== "1") {
    console.log(`[db] Membuat database "${DB_NAME}" ...`);
    run("createdb", ["-h", HOST, "-p", String(PORT), "-U", PG_USER, DB_NAME]);
  }
}

function start() {
  initialise();
  if (isRunning()) {
    console.log(`[db] PostgreSQL lokal sudah berjalan di ${HOST}:${PORT}.`);
  } else {
    console.log(`[db] Menjalankan PostgreSQL lokal di ${HOST}:${PORT} ...`);
    run(
      "pg_ctl",
      [
        "-D",
        DATA_DIR,
        "-l",
        LOG_FILE,
        "-o",
        `-p ${PORT} -h ${HOST}`,
        "-w",
        "start",
      ],
      { stdio: "inherit" }
    );
  }
  ensureDatabase();
  console.log(`[db] Siap: postgresql://${PG_USER}:***@${HOST}:${PORT}/${DB_NAME}`);
}

function stop() {
  if (!isInitialised()) {
    console.log("[db] Cluster lokal belum pernah diinisialisasi.");
    return;
  }
  if (!isRunning()) {
    console.log("[db] PostgreSQL lokal sedang tidak berjalan.");
    return;
  }
  run("pg_ctl", ["-D", DATA_DIR, "-m", "fast", "-w", "stop"], { stdio: "inherit" });
  console.log("[db] PostgreSQL lokal dihentikan.");
}

function status() {
  if (!isInitialised()) {
    console.log("[db] Belum diinisialisasi.");
    return;
  }
  const running = isRunning();
  console.log(
    running
      ? `[db] Berjalan di ${HOST}:${PORT} (data: ${DATA_DIR}).`
      : `[db] Tidak berjalan (data: ${DATA_DIR}).`
  );
  process.exitCode = running ? 0 : 3;
}

const command = (process.argv[2] || "start").toLowerCase();
if (command === "start") start();
else if (command === "stop") stop();
else if (command === "status") status();
else {
  console.error(`Perintah tidak dikenal: ${command}. Gunakan start | stop | status.`);
  process.exitCode = 1;
}
