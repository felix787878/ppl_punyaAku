import { IncentiveRecord, MonthlyIncomeSummary, Worker, DailyLog } from "../models/index.js";

export async function list(_req, res) {
  try {
    const rows = await IncentiveRecord.findAll({
      order: [["createdAt", "DESC"]],
      limit: 200,
      include: [
        { model: Worker, as: "worker", attributes: ["id", "nama"] },
        { model: DailyLog, as: "dailyLog" },
      ],
    });
    return res.json(rows);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Gagal memuat insentif" });
  }
}

export async function create(req, res) {
  try {
    const { workerId, dailyLogId, nominalUpah, jenisInsentif, periodeTanggal, status } = req.body;
    if (!workerId || !dailyLogId || nominalUpah == null) {
      return res.status(400).json({ message: "Pekerja, log harian, dan nominal wajib diisi" });
    }

    const [w, d] = await Promise.all([Worker.findByPk(workerId), DailyLog.findByPk(dailyLogId)]);
    if (!w) return res.status(404).json({ message: "Pekerja tidak ditemukan" });
    if (!d) return res.status(404).json({ message: "Log harian tidak ditemukan" });

    const row = await IncentiveRecord.create({
      workerId,
      dailyLogId,
      nominalUpah: Number(nominalUpah),
      jenisInsentif: jenisInsentif || null,
      periodeTanggal: periodeTanggal || null,
      status: status || "pending",
    });

    const full = await IncentiveRecord.findByPk(row.id, {
      include: [
        { model: Worker, as: "worker" },
        { model: DailyLog, as: "dailyLog" },
      ],
    });

    return res.status(201).json(full);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Gagal mencatat insentif" });
  }
}

export async function monthlySummary(req, res) {
  try {
    const workerId = req.params.workerId;
    const rows = await MonthlyIncomeSummary.findAll({
      where: { workerId },
      order: [
        ["tahun", "DESC"],
        ["bulan", "DESC"],
      ],
    });
    return res.json(rows);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Gagal memuat ringkasan bulanan" });
  }
}
