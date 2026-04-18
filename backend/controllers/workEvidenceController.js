import { WorkEvidence, DailyLog, User, Worker } from "../models/index.js";

export async function list(req, res) {
  try {
    const status = req.query.statusValidasi;
    const where = {};
    if (status && ["pending", "approved", "rejected"].includes(status)) {
      where.statusValidasi = status;
    }

    const rows = await WorkEvidence.findAll({
      where,
      order: [["uploadedAt", "DESC"]],
      limit: Math.min(200, parseInt(req.query.limit, 10) || 50),
      include: [
        {
          model: DailyLog,
          as: "dailyLog",
          include: [{ model: Worker, as: "worker", attributes: ["id", "nama"] }],
        },
        { model: User, as: "validator", attributes: ["id", "nama"] },
      ],
    });

    return res.json(rows);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Gagal memuat bukti kerja" });
  }
}

export async function create(req, res) {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "File foto wajib diunggah" });
    }

    const dailyLogId = req.body.dailyLogId || req.body.daily_log_id;
    const jenis = req.body.jenis;

    if (!dailyLogId || !jenis || !["before", "after"].includes(jenis)) {
      return res.status(400).json({ message: "ID log harian dan jenis (before/after) wajib valid" });
    }

    const log = await DailyLog.findByPk(dailyLogId);
    if (!log) {
      return res.status(404).json({ message: "Log harian tidak ditemukan" });
    }

    const filePath = `/uploads/${req.file.filename}`;
    const row = await WorkEvidence.create({
      dailyLogId,
      jenis,
      filePath,
      uploadedAt: new Date(),
      statusValidasi: "pending",
    });

    const full = await WorkEvidence.findByPk(row.id, {
      include: [{ model: DailyLog, as: "dailyLog" }],
    });

    return res.status(201).json(full);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Gagal mengunggah bukti" });
  }
}

export async function validateEvidence(req, res) {
  try {
    const { statusValidasi, catatanValidasi } = req.body;
    if (!statusValidasi || !["approved", "rejected"].includes(statusValidasi)) {
      return res.status(400).json({ message: "Status validasi harus approved atau rejected" });
    }

    const row = await WorkEvidence.findByPk(req.params.id);
    if (!row) {
      return res.status(404).json({ message: "Bukti tidak ditemukan" });
    }

    await row.update({
      statusValidasi,
      catatanValidasi: catatanValidasi || null,
      validatedByUserId: req.user.sub,
    });

    const full = await WorkEvidence.findByPk(row.id, {
      include: [
        { model: DailyLog, as: "dailyLog" },
        { model: User, as: "validator", attributes: ["id", "nama"] },
      ],
    });

    return res.json(full);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Gagal memvalidasi bukti" });
  }
}
