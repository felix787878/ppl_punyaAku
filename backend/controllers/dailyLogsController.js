import {
  DailyLog,
  MicroProgram,
  User,
  WorkEvidence,
  Worker,
  WorkSchedule,
} from "../models/index.js";

export async function list(req, res) {
  try {
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 50));
    const workerId = req.query.workerId;
    const scheduleId = req.query.scheduleId;

    const where = {};
    if (workerId) where.workerId = workerId;
    if (scheduleId) where.scheduleId = scheduleId;

    const logs = await DailyLog.findAll({
      where,
      limit,
      order: [["createdAt", "DESC"]],
      include: [
        { model: Worker, as: "worker", attributes: ["id", "nama", "kemampuanUtama"] },
        {
          model: WorkSchedule,
          as: "schedule",
          include: [{ model: MicroProgram, as: "program" }],
        },
        {
          model: WorkEvidence,
          as: "evidence",
          include: [{ model: User, as: "validator", attributes: ["id", "nama"] }],
        },
      ],
    });

    return res.json(logs);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Gagal memuat log harian" });
  }
}

export async function create(req, res) {
  try {
    const {
      workerId,
      scheduleId,
      tanggal,
      hadir,
      deskripsiAktivitas,
      luasAreaDibersihkan,
      volumeSampah,
    } = req.body;

    if (!workerId || !scheduleId || !tanggal) {
      return res.status(400).json({ message: "Pekerja, jadwal, dan tanggal wajib diisi" });
    }

    const [w, s] = await Promise.all([Worker.findByPk(workerId), WorkSchedule.findByPk(scheduleId)]);
    if (!w) return res.status(404).json({ message: "Pekerja tidak ditemukan" });
    if (!s) return res.status(404).json({ message: "Jadwal tidak ditemukan" });

    const log = await DailyLog.create({
      workerId,
      scheduleId,
      tanggal,
      hadir: hadir === true || hadir === "true" || hadir === 1,
      deskripsiAktivitas: deskripsiAktivitas || null,
      luasAreaDibersihkan: luasAreaDibersihkan != null ? Number(luasAreaDibersihkan) : null,
      volumeSampah: volumeSampah != null ? Number(volumeSampah) : null,
    });

    const full = await DailyLog.findByPk(log.id, {
      include: [
        { model: Worker, as: "worker" },
        { model: WorkSchedule, as: "schedule", include: [{ model: MicroProgram, as: "program" }] },
      ],
    });

    return res.status(201).json(full);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Gagal menyimpan log harian" });
  }
}
