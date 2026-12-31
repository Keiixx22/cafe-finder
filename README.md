# RuangKafe — Cafe Finder Surakarta

Website pencari kafe di Surakarta dengan halaman publik dan **Admin Dashboard** lengkap.
Dibangun dengan Next.js App Router, NextAuth (Auth.js v5), Prisma + PostgreSQL, Tailwind CSS v4, Zod + React Hook Form, Server Actions, Recharts, dan Zustand.

---

## Fitur

### Autentikasi
- **Login** (`/login`) — email & password, toggle lihat/sembunyikan password, checkbox **"Ingat saya"**, validasi Zod + React Hook Form, loading state, pesan error yang jelas (kredensial salah, akun ditangguhkan, akun diblokir), redirect otomatis sesuai role (`admin` → `/admin/dashboard`, `user` → `/dashboard`).
- **Register** (`/register`) — membuat akun role `USER` dengan konfirmasi password.
- **Lupa password** (`/forgot-password`) — halaman informasi jujur: reset mandiri via email belum dikonfigurasi, pengguna diarahkan menghubungi admin.
- **Login dengan Google** (opsional) — aktif otomatis jika `AUTH_GOOGLE_ID` & `AUTH_GOOGLE_SECRET` diisi. Callback diarahkan ke `/auth/redirect` yang memilih tujuan sesuai role.
- **Dashboard user** (`/dashboard`) — halaman minimal (sapaan, status akun, tautan jelajah kafe, tombol keluar), diproteksi agar hanya bisa diakses setelah login.
- **"Ingat saya"**: jika dicentang sesi berlaku 30 hari; jika tidak dicentang sesi dibatasi 24 jam (dicek di callback `jwt` dan di `proxy.js`).

### Admin Dashboard (`/admin/*`)
- **Layout admin** dengan sidebar (Dashboard, Cafes, Users, Reviews, Reports, Settings) + topbar berisi nama admin dari sesi, badge jumlah ulasan/laporan pending, dan tombol keluar. Responsif (drawer di layar kecil).
- **Dashboard** (`/admin/dashboard`) — kartu statistik (total cafe, pengguna, ulasan, cafe terpopuler), grafik batang ulasan 6 bulan terakhir (Recharts), donat status cafe, daftar ulasan & laporan terbaru.
- **Cafes** (`/admin/cafes`) — tabel dengan pencarian, pagination, badge status, tombol edit & hapus (dengan dialog konfirmasi).
- **Tambah / Edit Cafe** (`/admin/cafes/create`, `/admin/cafes/[id]/edit`) — nama, alamat, deskripsi, jam buka, status publikasi (`PUBLISHED`/`DRAFT`/`ARCHIVED`), upload foto (drag & drop atau pilih file, preview, JPG/PNG/WEBP maks 2 MB), dan checklist fasilitas.
- **Users** (`/admin/users`) — pencarian, pagination, ubah role (`USER` ↔ `ADMIN`), serta **suspend / ban / aktifkan** akun. Admin tidak dapat mengubah akunnya sendiri dan admin aktif terakhir tidak dapat diturunkan/diblokir.
- **Reviews** (`/admin/reviews`) — filter tab status (Semua / Menunggu / Disetujui / Ditolak), aksi setujui, tolak, atau hapus permanen. Rating & jumlah ulasan cafe dihitung ulang otomatis dari ulasan `APPROVED`.
- **Reports** (`/admin/reports`) — filter tab status (Semua / Pending / Resolved), aksi tandai selesai atau buka kembali.
- **Settings** (`/admin/settings`) — ubah nama profil admin dan ubah password (verifikasi password saat ini).

### Keamanan & otorisasi berlapis
1. **`src/proxy.js`** (pengganti `middleware.ts`) — pengecekan optimistis di edge memakai `getToken` dari `next-auth/jwt`: `/admin/*` hanya untuk admin, `/dashboard/*` hanya untuk user yang sudah login, dan `/login` / `/register` dialihkan jika sudah login.
2. **Layout admin** memanggil `requireAdmin()` (cek sesi + role langsung dari token yang disinkronkan dengan database).
3. **Setiap Server Action** memanggil `getAdminUser()` / `requireUser()` sendiri, karena Server Action dapat dipanggil langsung tanpa melewati proteksi halaman.
4. Callback `jwt` menyinkronkan ulang role, status, nama, dan email dari database pada setiap request. Jika user dihapus/di-suspend/di-ban, sesi otomatis tidak berlaku.

> **Catatan Next.js 16:** `middleware.ts` sudah deprecated dan diganti konvensi `proxy.js` dengan export bernama `proxy`. File yang dipakai project ini: `src/proxy.js`.

### Lain-lain
- Semua UI berbahasa Indonesia dengan brand **RuangKafe**.
- Toast notifikasi global (Zustand) untuk hasil aksi.
- Upload foto memvalidasi tipe & ukuran di client dan server; file lama dihapus saat diganti/dihapus.

---

## Stack

| Bagian | Teknologi |
| --- | --- |
| Framework | Next.js 16.3.8 (App Router, JavaScript) |
| Auth | NextAuth v5 beta (`next-auth@5.0.0-beta.32`) + `@auth/prisma-adapter` |
| Database | PostgreSQL + Prisma 6 |
| Styling | Tailwind CSS v4, lucide-react |
| Form & validasi | React Hook Form, Zod v4, `@hookform/resolvers` |
| Data & aksi | Server Actions, Prisma Client |
| Grafik | Recharts |
| State UI | Zustand |
| Password hashing | bcryptjs |

---

## Persiapan & Menjalankan

1. **Pastikan PostgreSQL berjalan** dan siapkan database kosong, misalnya `ruangkafe`.

2. **Salin environment variables** lalu sesuaikan:

   ```bash
   cp .env.example .env
   ```

   ```env
   DATABASE_URL="postgresql://postgres:postgres@localhost:5432/ruangkafe?schema=public"
   AUTH_SECRET="ganti-dengan-secret-acak-minimal-32-karakter"
   # Opsional:
   # AUTH_GOOGLE_ID=""
   # AUTH_GOOGLE_SECRET=""
   ```

   Buat `AUTH_SECRET` dengan `npx auth secret` atau `openssl rand -base64 32`.

3. **Install dependency** (script `postinstall` menjalankan `prisma generate`):

   ```bash
   npm install
   ```

4. **Buat tabel database** dan **isi data demo**:

   ```bash
   npm run db:push
   npm run db:seed
   ```

   > `db:seed` **mengosongkan semua tabel** lalu mengisi ulang data demo. Jangan jalankan di database berisi data penting.

5. **Jalankan aplikasi**:

   ```bash
   npm run dev
   ```

   Buka [http://localhost:3000](http://localhost:3000).

### Script npm

| Script | Fungsi |
| --- | --- |
| `npm run dev` | Jalankan development server |
| `npm run build` | Build produksi |
| `npm run start` | Jalankan hasil build |
| `npm run lint` | ESLint |
| `npm run db:push` | Sinkronkan schema Prisma ke database |
| `npm run db:seed` | Reset & isi data demo |
| `npm run db:studio` | Buka Prisma Studio |

### Akun demo (hasil seed)

| Role | Email | Password | Catatan |
| --- | --- | --- | --- |
| Admin | `admin@ruangkafe.id` | `admin123` | Admin utama |
| Admin | `fajar@example.com` | `user1234` | Admin kedua |
| User | `user@ruangkafe.id` | `user1234` | Akun pengguna aktif |

Seed juga membuat beberapa user dengan status `SUSPENDED` (`bagas@example.com`) dan `BANNED` (`dimas@example.com`) untuk mencoba pesan error login, 8 cafe (3 di antaranya diberi tanda "(Data Demo)"), 16 ulasan dengan status berbeda, dan 5 laporan.

---

## Struktur Folder

```text
cafe-finder/
├─ prisma/
│  ├─ schema.prisma            # Schema database (User, Cafe, Review, Report, dll.)
│  └─ seed.js                  # Data demo
├─ uploads/
│  └─ cafes/                   # Foto cafe hasil upload (driver lokal, di-gitignore)
├─ public/                     # Aset statis & gambar cafe contoh
├─ src/
│  ├─ proxy.js                 # Proteksi route di edge (pengganti middleware.ts)
│  ├─ auth.js                  # Konfigurasi NextAuth v5 (Credentials + Google opsional)
│  ├─ actions/
│  │  ├─ auth-actions.js       # registerUser
│  │  ├─ cafe-actions.js       # createCafe, updateCafe, deleteCafe
│  │  ├─ user-actions.js       # updateUserStatus, updateUserRole
│  │  ├─ review-actions.js     # approveReview, rejectReview, deleteReview
│  │  ├─ report-actions.js     # resolveReport, reopenReport
│  │  └─ settings-actions.js   # updateAdminProfile, changeAdminPassword
│  ├─ app/
│  │  ├─ (auth)/
│  │  │  ├─ login/page.js
│  │  │  ├─ register/page.js
│  │  │  └─ forgot-password/page.js
│  │  ├─ (admin)/admin/
│  │  │  ├─ layout.js          # Sidebar + topbar + requireAdmin()
│  │  │  ├─ loading.js
│  │  │  ├─ page.js            # redirect ke /admin/dashboard
│  │  │  ├─ dashboard/page.js
│  │  │  ├─ cafes/page.js
│  │  │  ├─ cafes/create/page.js
│  │  │  ├─ cafes/[id]/edit/page.js
│  │  │  ├─ users/page.js
│  │  │  ├─ reviews/page.js
│  │  │  ├─ reports/page.js
│  │  │  └─ settings/page.js
│  │  ├─ dashboard/page.js     # Dashboard dasar role user
│  │  ├─ api/auth/[...nextauth]/route.js
│  │  ├─ api/cafes/route.js    # API publik data cafe statis
│  │  ├─ auth/redirect/route.js# Tujuan redirect setelah login Google
│  │  ├─ uploads/[...path]/route.js # Menyajikan foto hasil upload
│  │  ├─ cafe/…, peta/, page.js     # Halaman publik
│  │  ├─ layout.js
│  │  └─ globals.css
│  ├─ components/
│  │  ├─ admin/
│  │  │  ├─ AdminShell.js
│  │  │  ├─ CafeForm.js
│  │  │  ├─ ConfirmActionButton.js
│  │  │  ├─ DashboardCharts.js
│  │  │  ├─ PageHeader.js
│  │  │  ├─ Pagination.js
│  │  │  ├─ ReportRowActions.js
│  │  │  ├─ ReviewRowActions.js
│  │  │  ├─ SettingsForm.js
│  │  │  ├─ StatCard.js
│  │  │  ├─ ToastViewport.js
│  │  │  └─ UserRowActions.js
│  │  ├─ auth/
│  │  │  ├─ AuthShell.js
│  │  │  ├─ LoginForm.js
│  │  │  ├─ LogoutButton.js
│  │  │  └─ RegisterForm.js
│  │  ├─ ui/
│  │  │  ├─ StatusBadge.js
│  │  │  ├─ StarRating.js
│  │  │  └─ form-styles.js
│  │  └─ … (komponen halaman publik)
│  ├─ lib/
│  │  ├─ prisma.js             # Prisma Client singleton
│  │  ├─ auth-guard.js         # getCurrentUser, requireAdmin, requireUser, getAdminUser
│  │  ├─ auth-shared.js        # helper token, path, TTL "remember me"
│  │  ├─ storage.js            # simpan/hapus foto cafe
│  │  ├─ validations/
│  │  │  ├─ auth.js            # loginSchema, registerSchema, updateProfileSchema, changePasswordSchema
│  │  │  └─ cafe.js            # cafeSchema
│  │  ├─ constants.js          # enum label, FACILITIES, PAGE_SIZE
│  │  ├─ format.js, search-params.js, utils.js, cafes.js, geo.js
│  ├─ data/cafes.json          # Data cafe statis untuk halaman publik
│  └─ store/admin-store.js     # Zustand: sidebar mobile + toast
├─ next.config.mjs             # bodySizeLimit Server Action 5 MB
├─ .env.example
└─ package.json
```

---

## Ringkasan Schema Prisma

```prisma
enum Role          { USER ADMIN }
enum UserStatus    { ACTIVE SUSPENDED BANNED }
enum CafeStatus    { PUBLISHED DRAFT ARCHIVED }
enum ReviewStatus  { PENDING APPROVED REJECTED }
enum ReportType    { WRONG_INFO CLOSED_PERMANENTLY CLOSED_TEMPORARILY WRONG_LOCATION OTHER }
enum ReportStatus  { PENDING RESOLVED }

model User {
  id            String     @id @default(cuid())
  name          String?
  email         String     @unique
  emailVerified DateTime?
  image         String?
  passwordHash  String?
  role          Role       @default(USER)
  status        UserStatus @default(ACTIVE)
  createdAt     DateTime   @default(now())
  updatedAt     DateTime   @updatedAt

  accounts Account[]
  sessions Session[]
  reviews  Review[]
  reports  Report[]
}

model Cafe {
  id            String     @id @default(cuid())
  slug          String     @unique
  name          String
  address       String
  description   String
  openingHours  String
  image         String?
  facilities    String[]   @default([])
  status        CafeStatus @default(PUBLISHED)
  rating        Float      @default(0)
  reviewCount   Int        @default(0)
  createdAt     DateTime   @default(now())
  updatedAt     DateTime   @updatedAt

  reviews Review[]
  reports Report[]
}

model Review {
  id        String       @id @default(cuid())
  rating    Int
  comment   String
  status    ReviewStatus @default(PENDING)
  userId    String
  cafeId    String
  createdAt DateTime     @default(now())
  updatedAt DateTime     @updatedAt

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)
  cafe Cafe @relation(fields: [cafeId], references: [id], onDelete: Cascade)
}

model Report {
  id          String       @id @default(cuid())
  type        ReportType
  description String
  adminNote   String?
  status      ReportStatus @default(PENDING)
  userId      String
  cafeId      String
  resolvedAt  DateTime?
  createdAt   DateTime     @default(now())
  updatedAt   DateTime     @updatedAt

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)
  cafe Cafe @relation(fields: [cafeId], references: [id], onDelete: Cascade)
}
```

Selain model di atas, schema juga memuat model standar Auth.js (`Account`, `Session`, `VerificationToken`) yang dibutuhkan `@auth/prisma-adapter`, serta index pada kolom relasi/status. Lihat `prisma/schema.prisma` untuk definisi lengkap (termasuk `@@map` ke nama tabel snake_case).

Nilai enum disimpan dalam huruf besar di database dan di-lowercase saat masuk ke token/sesi (`role: "admin"`, `status: "active"`).

---

## Catatan Implementasi

- **Penyimpanan foto cafe:** driver default menyimpan file di folder `uploads/cafes` (di root project, di luar `public/`). File disajikan melalui route handler `src/app/uploads/[...path]/route.js` pada URL `/uploads/cafes/<nama-file>`. Ini dipilih karena file yang ditambahkan ke `public/` setelah `next build` tidak dilayani oleh `next start`. Untuk deploy serverless (Vercel), ganti `saveCafeImage`/`deleteCafeImage` di `src/lib/storage.js` dan route handler tersebut dengan SDK storage (Vercel Blob, S3, Cloudinary, Supabase Storage, dll) karena filesystem serverless bersifat sementara.
- **Batasan ukuran upload:** validasi 2 MB di client dan server; batas body Server Action dinaikkan ke 5 MB di `next.config.mjs`.
- **Halaman publik belum memakai database:** halaman beranda, `/cafe`, `/cafe/[slug]`, `/peta`, dan `/api/cafes` masih membaca data statis `src/data/cafes.json` melalui `src/lib/cafes.js`. Data yang dikelola di `/admin/cafes` tersimpan di database dan belum ditampilkan di halaman publik.
- **Lupa password:** belum ada pengiriman email; halaman `/forgot-password` menjelaskan hal ini dan mengarahkan pengguna menghubungi admin.
- **Google OAuth:** opsional; tanpa kredensial Google, tombol login Google tidak ditampilkan.
- **Build & lint:** `npm run build` dan `npm run lint` (0 error) sudah diverifikasi. Alur login/logout, proteksi route, CRUD cafe + upload/hapus foto, moderasi ulasan (rating cafe dihitung ulang), suspend/aktifkan user, ubah role, resolve/reopen laporan, serta ubah profil & password admin sudah diuji runtime terhadap PostgreSQL.
