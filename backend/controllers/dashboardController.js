import { Op } from "sequelize";
import { endOfWeek, format, startOfWeek, parseISO, isValid } from "date-fns";
import {
  Worker,
  MicroProgram,
  WorkSchedule,
  IncentiveRecord,
  WorkArea,
  DailyLog,
} from "../models/index.js";

export async function stats(req, res) {
  try {
    const totalWorkers = await Worker.count();

    const activePrograms = await MicroProgram.count({ where: { status: "aktif" } });

    const dateStr = req.query.date || format(new Date(), "yyyy-MM-dd");
    const base = parseISO(dateStr);
    const d = isValid(base) ? base : new Date();
    const awal = format(startOfWeek(d, { weekStartsOn: 1 }), "yyyy-MM-dd");
    const akhir = format(endOfWeek(d, { weekStartsOn: 1 }), "yyyy-MM-dd");

    const weeklyTasksCount = await WorkSchedule.count({
      where: { tanggal: { [Op.between]: [awal, akhir] } },
    });

    const tugasSelesaiMingguIni = await DailyLog.count({
      where: {
        hadir: true,
        tanggal: { [Op.between]: [awal, akhir] },
      },
    });

    const incentiveTotal =
      (await IncentiveRecord.sum("nominalUpah", {
        where: { status: "paid" },
      })) || 0;

    const [petani, pembersih, pengrajin] = await Promise.all([
      Worker.count({ where: { kemampuanUtama: "petani" } }),
      Worker.count({ where: { kemampuanUtama: "pembersih" } }),
      Worker.count({ where: { kemampuanUtama: "pengrajin" } }),
    ]);

    return res.json({
      totalWorkers,
      activePrograms,
      weeklyTasksCount,
      tugasSelesaiMingguIni,
      mingguMulai: awal,
      mingguSelesai: akhir,
      incentiveTotalPaid: incentiveTotal,
      workersBySkill: [
        { name: "Petani", key: "petani", value: petani },
        { name: "Pembersih", key: "pembersih", value: pembersih },
        { name: "Pengrajin", key: "pengrajin", value: pengrajin },
      ],
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Gagal memuat statistik dasbor" });
  }
}

function tebakJenisVisual(namaArea) {
  const n = (namaArea || "").toLowerCase();
  if (n.includes("lahan") || n.includes("pangan") || n.includes("kebun")) return "pertanian";
  if (n.includes("kerajinan") || n.includes("balai") || n.includes("anyam")) return "kerajinan";
  return "kebersihan";
}

export async function mapAreas(_req, res) {
  try {
    const areas = await WorkArea.findAll({
      attributes: ["id", "namaArea", "deskripsi", "latitude", "longitude"],
      order: [["id", "ASC"]],
    });
    const data = areas.map((a) => {
      const j = a.toJSON();
      return { ...j, jenisVisual: tebakJenisVisual(j.namaArea) };
    });
    return res.json(data);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Gagal memuat area peta" });
  }
}
