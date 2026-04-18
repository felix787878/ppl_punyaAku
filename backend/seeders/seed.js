import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import bcrypt from "bcryptjs";
import { addDays, format } from "date-fns";
import dotenv from "dotenv";
import {
  sequelize,
  User,
  Household,
  Worker,
  MicroProgram,
  WorkArea,
  WorkSchedule,
  ScheduleAssignment,
  DailyLog,
  WorkEvidence,
  IncentiveRecord,
  MonthlyIncomeSummary,
  EducationContent,
  InventoryItem,
  ProductionRecord,
  DistributionRecord,
} from "../models/index.js";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const SALT = 10;

async function ensureDemoPhoto() {
  const uploadDir = path.join(__dirname, "..", "uploads");
  fs.mkdirSync(uploadDir, { recursive: true });
  const fname = "seed-bukti-demo.png";
  const fpath = path.join(uploadDir, fname);
  if (!fs.existsSync(fpath)) {
    const png = Buffer.from(
      "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==",
      "base64"
    );
    fs.writeFileSync(fpath, png);
  }
  return `/uploads/${fname}`;
}

async function seed() {
  await sequelize.authenticate();

  const existing = await Worker.count();
  if (existing > 0) {
    console.log("Seed dilewati: database sudah berisi data pekerja.");
    await sequelize.close();
    process.exit(0);
  }

  const demoPhotoPath = await ensureDemoPhoto();

  await sequelize.transaction(async (t) => {
    const adminHash = await bcrypt.hash("admin123", SALT);
    const pengawasHash = await bcrypt.hash("admin123", SALT);

    const admin = await User.create(
      {
        nama: "Asep Kumala",
        email: "admin@work4village.id",
        passwordHash: adminHash,
        role: "admin",
      },
      { transaction: t }
    );

    const pengawas = await User.create(
      {
        nama: "Dewi Lestari",
        email: "pengawas@work4village.id",
        passwordHash: pengawasHash,
        role: "pengawas",
      },
      { transaction: t }
    );

    const households = await Household.bulkCreate(
      [
        {
          kepalaKeluarga: "Budi Santoso",
          alamat: "Jl. Cipaganti No. 45, Kel. Cihapit, Kec. Bandung Wetan",
          rtRw: "003/009",
          jumlahAnggota: 4,
          pendapatanPerBulan: 3200000,
        },
        {
          kepalaKeluarga: "Siti Aminah",
          alamat: "Jl. Dago No. 112, Kel. Lebak Gede, Kec. Coblong",
          rtRw: "005/012",
          jumlahAnggota: 5,
          pendapatanPerBulan: 2800000,
        },
        {
          kepalaKeluarga: "Rudi Hartono",
          alamat: "Jl. Surapati No. 8, Kel. Cibeunying Kidul, Kec. Arcamanik",
          rtRw: "001/004",
          jumlahAnggota: 3,
          pendapatanPerBulan: 4100000,
        },
        {
          kepalaKeluarga: "Maya Kusuma",
          alamat: "Komplek Bumi Asri No. 22, Kel. Sukajadi, Kec. Sukajadi",
          rtRw: "010/002",
          jumlahAnggota: 6,
          pendapatanPerBulan: 2500000,
        },
        {
          kepalaKeluarga: "Agus Wijaya",
          alamat: "Jl. Cihampelas No. 210, Kel. Cipaganti, Kec. Coblong",
          rtRw: "007/011",
          jumlahAnggota: 2,
          pendapatanPerBulan: 3600000,
        },
      ],
      { transaction: t }
    );

    const programs = await MicroProgram.bulkCreate(
      [
        {
          namaProgram: "Kebersihan Lingkungan",
          jenisProgram: "kebersihan",
          deskripsi: "Pembersihan saluran dan TPS kelurahan.",
          tanggalMulai: "2026-01-01",
          tanggalSelesai: "2026-12-31",
          status: "aktif",
        },
        {
          namaProgram: "Kebun Pangan Komunitas",
          jenisProgram: "pertanian",
          deskripsi: "Tanam sayuran dan pendampingan petani pemula.",
          tanggalMulai: "2026-02-01",
          tanggalSelesai: "2026-11-30",
          status: "aktif",
        },
        {
          namaProgram: "Pengelolaan Sampah",
          jenisProgram: "kebersihan",
          deskripsi: "Bank sampah dan edukasi pilah di tingkat RT.",
          tanggalMulai: "2026-03-01",
          tanggalSelesai: "2026-12-31",
          status: "aktif",
        },
      ],
      { transaction: t }
    );

    const areas = await WorkArea.bulkCreate(
      [
        { namaArea: "TPS Cibeunying", deskripsi: "Tempat pemrosesan sementara.", latitude: -6.9039, longitude: 107.6085 },
        { namaArea: "Lahan Percontohan Arcamanik", deskripsi: "Plot demo pertanian perkotaan.", latitude: -6.9175, longitude: 107.6191 },
        { namaArea: "Sungai Cikapundung (segmen A)", deskripsi: "Pembersihan bibir sungai.", latitude: -6.8898, longitude: 107.64 },
        { namaArea: "Balai Kerajinan Sukajadi", deskripsi: "Pelatihan dan produksi anyaman.", latitude: -6.8945, longitude: 107.5937 },
        { namaArea: "Pasar Lingkar Cihampelas", deskripsi: "Area kerja kebersihan pasar.", latitude: -6.8941, longitude: 107.6055 },
      ],
      { transaction: t }
    );

    const kemampuan = ["petani", "pembersih", "pengrajin", "petani", "pembersih", "pengrajin", "petani", "pembersih", "pengrajin", "petani"];
    const namaPekerja = [
      "Andi Pratama",
      "Lina Marlina",
      "Joko Susilo",
      "Fitri Handayani",
      "Eko Wijaya",
      "Rina Kuswandari",
      "Hendra Gunawan",
      "Yuni Astuti",
      "Fajar Nugroho",
      "Dian Permata",
    ];

    const workers = [];
    for (let i = 0; i < 10; i += 1) {
      const hh = households[i % households.length];
      const bln = String((i % 11) + 1).padStart(2, "0");
      workers.push(
        await Worker.create(
          {
            nama: namaPekerja[i],
            tanggalLahir: `199${i % 10}-${bln}-15`,
            jenisKelamin: i % 2 === 0 ? "Laki-laki" : "Perempuan",
            alamat: `Bandung — ${hh.alamat.slice(0, 40)}…`,
            noTelepon: `0812${String(1000000 + i).slice(0, 7)}`,
            statusKeluarga: i % 3 === 0 ? "Kepala keluarga" : "Anggota",
            kemampuanUtama: kemampuan[i],
            householdId: hh.id,
          },
          { transaction: t }
        )
      );
    }

    const inventory = await InventoryItem.bulkCreate(
      [
        { namaItem: "Pupuk organik cair", kategori: "Pertanian", satuan: "liter", stokSaatIni: 120 },
        { namaItem: "Karung plastik", kategori: "Kebersihan", satuan: "buah", stokSaatIni: 200 },
        { namaItem: "Bambu olahan", kategori: "Kerajinan", satuan: "batang", stokSaatIni: 85 },
      ],
      { transaction: t }
    );

    const startMonday = new Date("2026-04-06T12:00:00");
    const schedules = [];
    for (let d = 0; d < 14; d += 1) {
      const day = addDays(startMonday, d);
      const tanggal = format(day, "yyyy-MM-dd");
      const prog = programs[d % 3];
      const area = areas[d % 5];
      const sch = await WorkSchedule.create(
        {
          programId: prog.id,
          workAreaId: area.id,
          tanggal,
          jamMulai: d % 2 === 0 ? "08:00:00" : "13:00:00",
          jamSelesai: d % 2 === 0 ? "11:00:00" : "16:00:00",
          shiftLabel: `Shift ${d + 1} — ${prog.namaProgram}`,
        },
        { transaction: t }
      );
      schedules.push(sch);
      await ScheduleAssignment.bulkCreate(
        [
          { scheduleId: sch.id, workerId: workers[0].id },
          { scheduleId: sch.id, workerId: workers[1].id },
        ],
        { transaction: t }
      );
    }

    const logs = [];
    for (let i = 0; i < 12; i += 1) {
      const sch = schedules[i % schedules.length];
      const w = workers[i % workers.length];
      const tanggal =
        sch.tanggal instanceof Date ? format(sch.tanggal, "yyyy-MM-dd") : String(sch.tanggal).slice(0, 10);
      const log = await DailyLog.create(
        {
          workerId: w.id,
          scheduleId: sch.id,
          tanggal,
          hadir: i % 5 !== 0,
          deskripsiAktivitas: `Kegiatan lapangan sesuai jadwal ${sch.shiftLabel || ""}.`,
          luasAreaDibersihkan: i % 2 === 0 ? 25 + i : null,
          volumeSampah: i % 3 === 0 ? 12 + i * 0.5 : null,
        },
        { transaction: t }
      );
      logs.push(log);
    }

    await WorkEvidence.bulkCreate(
      [
        {
          dailyLogId: logs[0].id,
          jenis: "before",
          filePath: demoPhotoPath,
          uploadedAt: new Date(),
          statusValidasi: "pending",
        },
        {
          dailyLogId: logs[1].id,
          jenis: "after",
          filePath: demoPhotoPath,
          uploadedAt: new Date(),
          statusValidasi: "approved",
          validatedByUserId: admin.id,
          catatanValidasi: "Sesuai standar.",
        },
      ],
      { transaction: t }
    );

    await IncentiveRecord.bulkCreate(
      [
        {
          workerId: workers[0].id,
          dailyLogId: logs[0].id,
          nominalUpah: 85000,
          jenisInsentif: "harian",
          periodeTanggal: logs[0].tanggal,
          status: "paid",
        },
        {
          workerId: workers[1].id,
          dailyLogId: logs[1].id,
          nominalUpah: 95000,
          jenisInsentif: "harian",
          periodeTanggal: logs[1].tanggal,
          status: "pending",
        },
      ],
      { transaction: t }
    );

    await MonthlyIncomeSummary.bulkCreate(
      [
        { workerId: workers[0].id, tahun: 2026, bulan: 4, totalUpah: 1200000 },
        { workerId: workers[1].id, tahun: 2026, bulan: 4, totalUpah: 980000 },
      ],
      { transaction: t }
    );

    await EducationContent.bulkCreate(
      [
        {
          judul: "Pengomposan skala rumah tangga",
          kategori: "sampah",
          isi: "Langkah membuat kompos dari sisa dapur dan daun kering.",
          mediaUrl: null,
          publishedAt: new Date(),
        },
        {
          judul: "Tanam kangkung hidroponik sederhana",
          kategori: "menanam",
          isi: "Media air dan nutrisi dasar untuk pekarangan sempit.",
          mediaUrl: null,
          publishedAt: new Date(),
        },
      ],
      { transaction: t }
    );

    await ProductionRecord.bulkCreate(
      [
        {
          programId: programs[1].id,
          workAreaId: areas[1].id,
          inventoryItemId: inventory[0].id,
          jumlah: 40,
          tanggalProduksi: "2026-04-10",
        },
        {
          programId: programs[2].id,
          workAreaId: areas[0].id,
          inventoryItemId: inventory[1].id,
          jumlah: 30,
          tanggalProduksi: "2026-04-12",
        },
      ],
      { transaction: t }
    );

    await DistributionRecord.bulkCreate(
      [
        {
          inventoryItemId: inventory[1].id,
          householdId: households[0].id,
          jumlah: 15,
          tanggalDistribusi: "2026-04-11",
          tujuan: "Keluarga Prasejahtera — RT 003",
        },
        {
          inventoryItemId: inventory[0].id,
          householdId: households[2].id,
          jumlah: 5,
          tanggalDistribusi: "2026-04-13",
          tujuan: "Kebun komunitas",
        },
      ],
      { transaction: t }
    );

  });

  console.log("Seed selesai: pengguna admin, pengawas, pekerja, jadwal 2 minggu, log, bukti, insentif.");
  await sequelize.close();
  process.exit(0);
}

seed().catch((e) => {
  console.error(e);
  process.exit(1);
});
