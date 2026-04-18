/** Data contoh untuk UI — ganti dengan fetch API saat endpoint siap */

export const MOCK_SKILL_COUNTS = [
  { name: "Petani", value: 42, fill: "#2D7A4F" },
  { name: "Pembersih", value: 28, fill: "#DC2626" },
  { name: "Pengrajin", value: 19, fill: "#EAB308" },
];

export const MOCK_WEEKLY_TASKS = { aktif: 18, terjadwal: 24, selesai: 56 };

export const MOCK_ANNOUNCEMENTS = [
  { id: 1, judul: "Rapat koordinasi RT 12", tanggal: "2026-04-17", ringkas: "Evaluasi program kebersihan mingguan." },
  { id: 2, judul: "Distribusi bibit jagung", tanggal: "2026-04-16", ringkas: "Pendataan penerima di posko desa." },
  { id: 3, judul: "Pengumpulan sampah anorganik", tanggal: "2026-04-15", ringkas: "Bank sampah buka pukul 08.00–12.00." },
  { id: 4, judul: "Pelatihan anyaman bambu", tanggal: "2026-04-14", ringkas: "Kuota 20 peserta — daftar ke pengawas." },
  { id: 5, judul: "Pemeliharaan drainase", tanggal: "2026-04-12", ringkas: "Mohon warga menjaga kebersihan saluran." },
];

export const MOCK_ACTIVITY_ROWS = [
  {
    id: 1,
    pekerja: "Siti Aminah",
    jenis: "Kebersihan",
    supervisor: "Budi Santoso",
    upah: 85000,
    tanggal: "2026-04-17",
    status: "pending",
    thumb: "https://images.unsplash.com/photo-1503387762-592deb58ef4e?w=120&h=120&fit=crop",
  },
  {
    id: 2,
    pekerja: "Rudi Hartono",
    jenis: "Pertanian",
    supervisor: "Lina Marlina",
    upah: 120000,
    tanggal: "2026-04-17",
    status: "pending",
    thumb: "https://images.unsplash.com/photo-1625246333195-78d9c38ad449?w=120&h=120&fit=crop",
  },
  {
    id: 3,
    pekerja: "Maya Kusuma",
    jenis: "Kerajinan",
    supervisor: "Budi Santoso",
    upah: 95000,
    tanggal: "2026-04-16",
    status: "aktif",
    thumb: "https://images.unsplash.com/photo-1452860606245-08befc7ff876?w=120&h=120&fit=crop",
  },
];

export const MOCK_WORK_AREAS = [
  { id: 1, nama: "TPS Desa A", lat: -6.95, lng: 110.42, jenisProgram: "kebersihan" },
  { id: 2, nama: "Lahan Percontohan", lat: -6.96, lng: 110.44, jenisProgram: "pertanian" },
  { id: 3, nama: "Balai Kerajinan", lat: -6.94, lng: 110.41, jenisProgram: "kerajinan" },
  { id: 4, nama: "Sungai Desa", lat: -6.97, lng: 110.43, jenisProgram: "kebersihan" },
];

export const MOCK_WORKERS = Array.from({ length: 37 }).map((_, i) => ({
  id: i + 1,
  nama: `Pekerja ${i + 1}`,
  kemampuan: ["petani", "pembersih", "pengrajin"][i % 3],
  tanggalLahir: "1990-05-15",
  statusKeluarga: i % 4 === 0 ? "Kepala keluarga" : "Anggota",
  hariKerja: 12 + (i % 8),
  skor: 70 + (i % 30),
  tugasAktif: i % 7 === 0 ? 0 : 1 + (i % 3),
}));

export const MOCK_UPAH_SEKTOR = [
  { sektor: "Pertanian", total: 42_000_000 },
  { sektor: "Kebersihan", total: 28_500_000 },
  { sektor: "Kerajinan", total: 19_200_000 },
];

export const MOCK_ATTENDANCE_WEEKLY = [
  { minggu: "M1", rata: 88 },
  { minggu: "M2", rata: 91 },
  { minggu: "M3", rata: 86 },
  { minggu: "M4", rata: 93 },
];

export const MOCK_SUPERVISORS = [
  {
    id: 1,
    nama: "Budi Santoso",
    kemampuan: "pembersih",
    tugasAktif: 6,
    pendingThumb: "https://images.unsplash.com/photo-1581578731548-c64695cc6952?w=80&h=80&fit=crop",
  },
  {
    id: 2,
    nama: "Lina Marlina",
    kemampuan: "petani",
    tugasAktif: 4,
    pendingThumb: "https://images.unsplash.com/photo-1501004318641-b39e6451bec6?w=80&h=80&fit=crop",
  },
  {
    id: 3,
    nama: "Agus Wijaya",
    kemampuan: "pengrajin",
    tugasAktif: 3,
    pendingThumb: null,
  },
];

export const MOCK_CHAT_THREADS = [
  { id: 1, dari: "Budi Santoso", preview: "Koordinasi lapangan jam 07.00 ya.", waktu: "08:12" },
  { id: 2, dari: "Lina Marlina", preview: "Bibit sudah sampai di gudang.", waktu: "Kemarin" },
  { id: 3, dari: "Agus Wijaya", preview: "Mohon konfirmasi jadwal anyaman.", waktu: "Kemarin" },
];

export const MOCK_EDUCATION = [
  {
    id: 1,
    judul: "Pengelolaan pupuk organik",
    kategori: "menanam",
    ringkas: "Langkah kompos dari sampah dapur hingga siap pakai.",
  },
  {
    id: 2,
    judul: "Pemisahan sampah di rumah",
    kategori: "sampah",
    ringkas: "3 kategori: organik, anorganik, B3 sederhana.",
  },
  {
    id: 3,
    judul: "Finishing anyaman",
    kategori: "kerajinan",
    ringkas: "Pengawetan warna alami dan pengemasan.",
  },
  {
    id: 4,
    judul: "Tanam padi sistem jajar legowo",
    kategori: "menanam",
    ringkas: "Peningkatan hasil dengan pola baris teratur.",
  },
];

export const MOCK_INVENTORY = [
  { id: 1, nama: "Pupuk organik (kg)", kategori: "Pertanian", satuan: "kg", stok: 420 },
  { id: 2, nama: "Karung sampah", kategori: "Kebersihan", satuan: "buah", stok: 180 },
  { id: 3, nama: "Bambu olahan", kategori: "Kerajinan", satuan: "batang", stok: 95 },
];

export const MOCK_PRODUCTION = [
  { id: 1, item: "Kompos", jumlah: 120, tanggal: "2026-04-10", program: "Kebersihan Hijau" },
  { id: 2, item: "Anyaman", jumlah: 24, tanggal: "2026-04-11", program: "Kriya Desa" },
];

export const MOCK_DISTRIBUTION = [
  { id: 1, item: "Bibit jagung", jumlah: 50, tanggal: "2026-04-09", tujuan: "Keluarga Prasejahtera" },
  { id: 2, item: "Karung", jumlah: 30, tanggal: "2026-04-08", tujuan: "TPS Desa A" },
];

export function buildCalendarEvents(baseDate = new Date()) {
  const d0 = new Date(baseDate);
  d0.setHours(0, 0, 0, 0);
  const add = (dayOffset, h1, m1, h2, m2, title, jenis) => {
    const s = new Date(d0);
    s.setDate(s.getDate() + dayOffset);
    s.setHours(h1, m1, 0, 0);
    const e = new Date(s);
    e.setHours(h2, m2, 0, 0);
    return { title, start: s, end: e, resource: { jenis } };
  };
  return [
    add(0, 8, 0, 10, 30, "Sapu wilayah pasar", "kebersihan"),
    add(0, 13, 0, 15, 0, "Penyiraman demo plot", "pertanian"),
    add(1, 9, 0, 12, 0, "Anyaman pesanan RT 05", "kerajinan"),
    add(2, 7, 30, 9, 0, "Pengangkutan sampah", "kebersihan"),
    add(3, 10, 0, 11, 30, "Pendampingan panen", "pertanian"),
    add(4, 14, 0, 16, 0, "QC produk anyaman", "kerajinan"),
  ];
}

export const MOCK_TODAY_SCHEDULE = [
  { id: 1, label: "Kebersihan — Pasar Desa", jam: "08.00–10.30", lokasi: "Area pasar" },
  { id: 2, label: "Pertanian — Plot percontohan", jam: "13.00–15.00", lokasi: "Dusun II" },
];
