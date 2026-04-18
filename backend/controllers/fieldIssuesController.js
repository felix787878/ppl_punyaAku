import { FieldIssue, WorkSchedule, User } from "../models/index.js";

export async function list(_req, res) {
  try {
    const rows = await FieldIssue.findAll({
      order: [["tanggal", "DESC"]],
      limit: 100,
      include: [
        { model: WorkSchedule, as: "schedule" },
        { model: User, as: "reporter", attributes: ["id", "nama", "email"] },
      ],
    });
    return res.json(rows);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Gagal memuat laporan masalah" });
  }
}

export async function create(req, res) {
  try {
    const { scheduleId, tanggal, deskripsiMasalah } = req.body;
    if (!scheduleId || !tanggal || !deskripsiMasalah) {
      return res.status(400).json({ message: "Jadwal, tanggal, dan deskripsi wajib diisi" });
    }

    const schedule = await WorkSchedule.findByPk(scheduleId);
    if (!schedule) {
      return res.status(404).json({ message: "Jadwal tidak ditemukan" });
    }

    const row = await FieldIssue.create({
      scheduleId,
      reportedByUserId: req.user.sub,
      tanggal,
      deskripsiMasalah,
      status: "open",
    });

    const full = await FieldIssue.findByPk(row.id, {
      include: [
        { model: WorkSchedule, as: "schedule" },
        { model: User, as: "reporter", attributes: ["id", "nama"] },
      ],
    });

    return res.status(201).json(full);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Gagal menyimpan laporan masalah" });
  }
}
