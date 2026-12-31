/**
 * Seed data DEMO untuk RuangKafe.
 * PERINGATAN: script ini mengosongkan tabel users, cafes, reviews, reports, dll.
 * Jalankan hanya untuk development: `npm run db:seed`
 */
const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs");

const prisma = new PrismaClient();

const DEMO_PASSWORD = {
  admin: "admin123",
  user: "user1234",
  other: "user1234",
};

function daysAgo(days) {
  return new Date(Date.now() - days * 24 * 60 * 60 * 1000);
}

async function main() {
  console.log("Mengosongkan tabel demo...");
  await prisma.report.deleteMany();
  await prisma.review.deleteMany();
  await prisma.account.deleteMany();
  await prisma.session.deleteMany();
  await prisma.verificationToken.deleteMany();
  await prisma.cafe.deleteMany();
  await prisma.user.deleteMany();

  const [adminHash, userHash] = await Promise.all([
    bcrypt.hash(DEMO_PASSWORD.admin, 12),
    bcrypt.hash(DEMO_PASSWORD.user, 12),
  ]);

  console.log("Membuat user demo...");
  const admin = await prisma.user.create({
    data: {
      name: "Admin RuangKafe",
      email: "admin@ruangkafe.id",
      passwordHash: adminHash,
      role: "ADMIN",
      status: "ACTIVE",
      emailVerified: daysAgo(90),
    },
  });

  const [userBiasa, rina, bagas, sinta, dimas, ayu, fajar] = await Promise.all([
    prisma.user.create({
      data: {
        name: "Pengguna Demo",
        email: "user@ruangkafe.id",
        passwordHash: userHash,
        role: "USER",
        status: "ACTIVE",
        emailVerified: daysAgo(40),
      },
    }),
    prisma.user.create({
      data: {
        name: "Rina Prasetyo",
        email: "rina@example.com",
        passwordHash: userHash,
        role: "USER",
        status: "ACTIVE",
        emailVerified: daysAgo(25),
      },
    }),
    prisma.user.create({
      data: {
        name: "Bagas Nugroho",
        email: "bagas@example.com",
        passwordHash: userHash,
        role: "USER",
        status: "SUSPENDED",
      },
    }),
    prisma.user.create({
      data: {
        name: "Sinta Maharani",
        email: "sinta@example.com",
        passwordHash: userHash,
        role: "USER",
        status: "ACTIVE",
        emailVerified: daysAgo(12),
      },
    }),
    prisma.user.create({
      data: {
        name: "Dimas Anggara",
        email: "dimas@example.com",
        passwordHash: userHash,
        role: "USER",
        status: "BANNED",
      },
    }),
    prisma.user.create({
      data: {
        name: "Ayu Lestari",
        email: "ayu@example.com",
        passwordHash: userHash,
        role: "USER",
        status: "ACTIVE",
        emailVerified: daysAgo(6),
      },
    }),
    prisma.user.create({
      data: {
        name: "Fajar Setiawan",
        email: "fajar@example.com",
        passwordHash: userHash,
        role: "ADMIN",
        status: "ACTIVE",
        emailVerified: daysAgo(60),
      },
    }),
  ]);

  console.log("Membuat data cafe contoh...");
  const cafeData = [
    {
      slug: "lightspace-coffee-eatery",
      name: "Lightspace Coffee & Eatery",
      address:
        "Jl. Al Ikhlas, Mendungan, Pabelan, Kec. Kartasura, Kabupaten Sukoharjo, Jawa Tengah 57145",
      description:
        "Kafe luas dengan pencahayaan alami, cocok untuk kerja santai maupun diskusi kelompok. Menyediakan area indoor ber-AC dan beberapa meja outdoor.",
      openingHours: "Setiap hari, 08.00 – 23.00",
      facilities: ["wifi", "colokan", "outdoor", "ac", "mushola", "parkir"],
      status: "PUBLISHED",
    },
    {
      slug: "konco-space",
      name: "Konco Space",
      address:
        "Jl. Slamet Riyadi No. 357, Makamhaji, Kec. Kartasura, Kabupaten Sukoharjo, Jawa Tengah 57169",
      description:
        "Ruang nongkrong dengan suasana hangat dan menu kopi susu andalan. Populer di kalangan mahasiswa sekitar kampus.",
      openingHours: "Setiap hari, 10.00 – 24.00",
      facilities: ["wifi", "colokan", "outdoor", "parkir", "smoking_area"],
      status: "PUBLISHED",
    },
    {
      slug: "axl-coffee",
      name: "Axl Coffee",
      address:
        "Jl. Slamet Riyadi, Makamhaji, Kec. Kartasura, Kabupaten Sukoharjo, Jawa Tengah 57161",
      description:
        "Kedai kopi sederhana dengan harga terjangkau. Tempat terbatas namun nyaman untuk ngopi singkat atau mengerjakan tugas ringan.",
      openingHours: "Senin – Sabtu, 11.00 – 22.00",
      facilities: ["wifi", "colokan", "parkir"],
      status: "PUBLISHED",
    },
    {
      slug: "gemati-coffee",
      name: "Gemati Coffee",
      address:
        "Jl. Matoa Raya I, Karangasem, Kec. Laweyan, Kota Surakarta, Jawa Tengah 57145",
      description:
        "Kafe kecil dengan konsep homey dan suasana tenang. Cocok untuk membaca, menulis, atau bekerja sendiri sambil menikmati kopi manual brew.",
      openingHours: "Selasa – Minggu, 09.00 – 21.00",
      facilities: ["wifi", "colokan", "ac", "quiet"],
      status: "PUBLISHED",
    },
    {
      slug: "margi-coffee",
      name: "Margi Coffee",
      address:
        "Jl. Matoa Raya I, Karangasem, Kec. Laweyan, Kota Surakarta, Jawa Tengah 57145",
      description:
        "Tempat nongkrong malam dengan area outdoor luas. Ramai pada akhir pekan, tersedia makanan ringan dan kopi kekinian.",
      openingHours: "Setiap hari, 15.00 – 24.00",
      facilities: ["outdoor", "parkir", "smoking_area", "wifi"],
      status: "PUBLISHED",
    },
    {
      slug: "contoh-kedai-manahan",
      name: "Kedai Contoh Manahan (Data Demo)",
      address: "Jl. Contoh No. 10, Manahan, Banjarsari, Kota Surakarta",
      description:
        "Data contoh untuk demo admin: kafe dengan ruang meeting kecil dan area kerja yang tenang di kawasan Manahan.",
      openingHours: "Setiap hari, 08.00 – 22.00",
      facilities: ["wifi", "colokan", "ac", "meeting_room", "quiet", "mushola"],
      status: "PUBLISHED",
    },
    {
      slug: "contoh-ruang-kerja-laweyan",
      name: "Ruang Kerja Contoh Laweyan (Data Demo)",
      address: "Jl. Contoh No. 22, Laweyan, Kota Surakarta",
      description:
        "Data contoh untuk demo admin: kafe dengan banyak stopkontak dan meja panjang untuk bekerja jarak jauh.",
      openingHours: "Senin – Jumat, 08.00 – 20.00",
      facilities: ["wifi", "colokan", "ac", "quiet", "parkir"],
      status: "DRAFT",
    },
    {
      slug: "contoh-kafe-jebres",
      name: "Kafe Contoh Jebres (Data Demo)",
      address: "Jl. Contoh No. 35, Jebres, Kota Surakarta",
      description:
        "Data contoh untuk demo admin: kafe lama yang sudah tutup permanen dan diarsipkan dari daftar publik.",
      openingHours: "Tutup permanen",
      facilities: ["wifi", "outdoor"],
      status: "ARCHIVED",
    },
  ];

  const cafes = {};
  for (const [i, data] of cafeData.entries()) {
    const created = await prisma.cafe.create({
      data: {
        ...data,
        createdAt: daysAgo(60 - i * 6),
        updatedAt: daysAgo(10 - i),
      },
    });
    cafes[data.slug] = created;
  }

  console.log("Membuat ulasan contoh...");
  const reviewSeed = [
    // Lightspace
    { cafe: "lightspace-coffee-eatery", user: rina.id, rating: 5, comment: "Tempatnya luas dan terang, wifi kencang. Betah kerja berjam-jam.", status: "APPROVED", days: 28 },
    { cafe: "lightspace-coffee-eatery", user: sinta.id, rating: 4, comment: "Kopi enak, tapi saat jam makan siang agak ramai dan susah cari colokan.", status: "APPROVED", days: 21 },
    { cafe: "lightspace-coffee-eatery", user: ayu.id, rating: 5, comment: "Pelayanan ramah, ada mushola juga. Recommended untuk meeting kecil.", status: "APPROVED", days: 9 },
    // Konco Space
    { cafe: "konco-space", user: rina.id, rating: 4, comment: "Suasana hangat dan musiknya pas. Kopi susunya manisnya pas.", status: "APPROVED", days: 18 },
    { cafe: "konco-space", user: bagas.id, rating: 3, comment: "Parkir agak sempit saat malam weekends.", status: "APPROVED", days: 15 },
    { cafe: "konco-space", user: fajar.id, rating: 4, comment: "Tempat nongkrong favorit, tapi kurang cocok untuk kerja fokus karena berisik.", status: "PENDING", days: 2 },
    // Axl Coffee
    { cafe: "axl-coffee", user: sinta.id, rating: 4, comment: "Harga mahasiswa, rasa tetap enak. Cocok buat nugas singkat.", status: "APPROVED", days: 14 },
    { cafe: "axl-coffee", user: ayu.id, rating: 5, comment: "Baristanya ramah dan tempatnya bersih.", status: "APPROVED", days: 6 },
    { cafe: "axl-coffee", user: dimas.id, rating: 1, comment: "PROMO MURAH KLIK LINK DI BIO!!!", status: "REJECTED", days: 5 },
    // Gemati
    { cafe: "gemati-coffee", user: rina.id, rating: 5, comment: "Paling tenang untuk skripsi. Playlist musiknya tidak mengganggu.", status: "APPROVED", days: 30 },
    { cafe: "gemati-coffee", user: userBiasa.id, rating: 4, comment: "Tempatnya kecil, jadi datang lebih awal kalau mau dapat meja dekat colokan.", status: "APPROVED", days: 11 },
    { cafe: "gemati-coffee", user: sinta.id, rating: 5, comment: "Manual brew-nya juara. Suasana homey banget.", status: "PENDING", days: 1 },
    // Margi
    { cafe: "margi-coffee", user: ayu.id, rating: 4, comment: "Enak buat nongkrong malam, area outdoornya luas.", status: "APPROVED", days: 8 },
    { cafe: "margi-coffee", user: bagas.id, rating: 3, comment: "Agak berisik kalau lagi ramai, tapi tempat duduk banyak.", status: "APPROVED", days: 20 },
    // Manahan (demo)
    { cafe: "contoh-kedai-manahan", user: fajar.id, rating: 5, comment: "Ruang meeting-nya bersih dan tenang, cocok untuk diskusi tim.", status: "APPROVED", days: 4 },
    { cafe: "contoh-kedai-manahan", user: rina.id, rating: 4, comment: "Menu makanannya cukup variatif.", status: "PENDING", days: 3 },
  ];

  for (const r of reviewSeed) {
    await prisma.review.create({
      data: {
        rating: r.rating,
        comment: r.comment,
        status: r.status,
        userId: r.user,
        cafeId: cafes[r.cafe].id,
        createdAt: daysAgo(r.days),
        updatedAt: daysAgo(r.days),
      },
    });
  }

  console.log("Menghitung ulang rating cafe dari ulasan berstatus APPROVED...");
  const grouped = await prisma.review.groupBy({
    by: ["cafeId"],
    where: { status: "APPROVED" },
    _avg: { rating: true },
    _count: { _all: true },
  });
  for (const cafe of Object.values(cafes)) {
    const stat = grouped.find((g) => g.cafeId === cafe.id);
    await prisma.cafe.update({
      where: { id: cafe.id },
      data: {
        rating: stat ? Number((stat._avg.rating ?? 0).toFixed(2)) : 0,
        reviewCount: stat ? stat._count._all : 0,
      },
    });
  }

  console.log("Membuat laporan contoh...");
  const reportSeed = [
    {
      type: "WRONG_INFO",
      description: "Jam operasional di halaman kafe tertulis tutup 22.00, padahal di lokasi tutup 24.00.",
      status: "PENDING",
      cafe: "konco-space",
      user: rina.id,
      days: 1,
    },
    {
      type: "CLOSED_PERMANENTLY",
      description: "Kafe ini sudah tidak beroperasi sejak bulan lalu, papan namanya sudah dicopot.",
      status: "PENDING",
      cafe: "contoh-kafe-jebres",
      user: ayu.id,
      days: 2,
    },
    {
      type: "WRONG_LOCATION",
      description: "Titik peta bergeser sekitar 300 meter ke arah utara dari lokasi sebenarnya.",
      status: "PENDING",
      cafe: "margi-coffee",
      user: sinta.id,
      days: 4,
      adminNote: null,
    },
    {
      type: "CLOSED_TEMPORARILY",
      description: "Sedang renovasi, tutup sementara selama dua minggu.",
      status: "RESOLVED",
      cafe: "axl-coffee",
      user: userBiasa.id,
      days: 13,
      adminNote: "Sudah dicek, kafe buka kembali normal. Terima kasih.",
      resolvedAt: daysAgo(9),
    },
    {
      type: "OTHER",
      description: "Ada ulasan spam berisi tautan promosi di halaman kafe.",
      status: "RESOLVED",
      cafe: "axl-coffee",
      user: rina.id,
      days: 5,
      adminNote: "Ulasan spam sudah dihapus.",
      resolvedAt: daysAgo(4),
    },
  ];

  for (const r of reportSeed) {
    await prisma.report.create({
      data: {
        type: r.type,
        description: r.description,
        status: r.status,
        adminNote: r.adminNote ?? null,
        resolvedAt: r.resolvedAt ?? null,
        userId: r.user,
        cafeId: cafes[r.cafe].id,
        createdAt: daysAgo(r.days),
        updatedAt: daysAgo(r.days),
      },
    });
  }

  console.log("\nSeed selesai. Akun demo:");
  console.log("  Admin : admin@ruangkafe.id / admin123");
  console.log("  User  : user@ruangkafe.id  / user1234");
  console.log("  Admin ke-2: fajar@example.com / user1234");
  console.log("  userId admin:", admin.id);
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
