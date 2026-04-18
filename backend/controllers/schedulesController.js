import { Op } from "sequelize";
import { endOfWeek, format, isValid, parseISO, startOfWeek } from "date-fns";
import {
  MicroProgram,
  ScheduleAssignment,
  WorkArea,
  Worker,
  WorkSchedule,
} from "../models/index.js";

function normalizeTime(t) {
  if (!t) return "00:00:00";
  const s = String(t).trim();
  if (s.length === 5) return `${s}:00`;
  return s;
}

export async function list(req, res) {
  try {
    const { dari, sampai } = req.query;
    const where = {};
    if (dari && sampai) {
      where.tanggal = { [Op.between]: [dari, sampai] };
    }
    const schedules = await WorkSchedule.findAll({
      where,
      include: [
        { model: MicroProgram, as: "program" },
        { model: WorkArea, as: "workArea" },
        {
          model: Worker,
          as: "assignedWorkers",
          through: { attributes: [] },
        },
      ],
      order: [
        ["tanggal", "ASC"],
        ["jamMulai", "ASC"],
      ],
    });
    return res.json(schedules);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Gagal memuat jadwal" });
  }
}

export async function week(req, res) {
  try {
    const dateStr = req.query.date || format(new Date(), "yyyy-MM-dd");
    const base = parseISO(dateStr);
    if (!isValid(base)) {
      return res.status(400).json({ message: "Parameter date harus YYYY-MM-DD yang valid" });
    }
    const start = format(startOfWeek(base, { weekStartsOn: 1 }), "yyyy-MM-dd");
    const end = format(endOfWeek(base, { weekStartsOn: 1 }), "yyyy-MM-dd");

    const schedules = await WorkSchedule.findAll({
      where: { tanggal: { [Op.between]: [start, end] } },
      include: [
        { model: MicroProgram, as: "program" },
        { model: WorkArea, as: "workArea" },
        {
          model: Worker,
          as: "assignedWorkers",
          through: { attributes: [] },
        },
      ],
      order: [
        ["tanggal", "ASC"],
        ["jamMulai", "ASC"],
      ],
    });

    return res.json({ mingguMulai: start, mingguSelesai: end, data: schedules });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Gagal memuat jadwal mingguan" });
  }
}

export async function create(req, res) {
  try {
    const {
      programId,
      workAreaId,
      tanggal,
      jamMulai,
      jamSelesai,
      shiftLabel,
      workerIds,
    } = req.body;

    if (!programId || !workAreaId || !tanggal || !jamMulai || !jamSelesai) {
      return res.status(400).json({ message: "Program, area kerja, tanggal, dan jam wajib diisi" });
    }

    const [program, area] = await Promise.all([
      MicroProgram.findByPk(programId),
      WorkArea.findByPk(workAreaId),
    ]);
    if (!program) return res.status(404).json({ message: "Program tidak ditemukan" });
    if (!area) return res.status(404).json({ message: "Area kerja tidak ditemukan" });

    const schedule = await WorkSchedule.create({
      programId,
      workAreaId,
      tanggal,
      jamMulai: normalizeTime(jamMulai),
      jamSelesai: normalizeTime(jamSelesai),
      shiftLabel: shiftLabel || null,
    });

    const ids = Array.isArray(workerIds) ? workerIds : [];
    for (const wid of ids) {
      const w = await Worker.findByPk(wid);
      if (w) {
        await ScheduleAssignment.create({ scheduleId: schedule.id, workerId: wid });
      }
    }

    const full = await WorkSchedule.findByPk(schedule.id, {
      include: [
        { model: MicroProgram, as: "program" },
        { model: WorkArea, as: "workArea" },
        { model: Worker, as: "assignedWorkers", through: { attributes: [] } },
      ],
    });

    return res.status(201).json(full);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Gagal membuat jadwal" });
  }
}
