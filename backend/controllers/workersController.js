import { Op } from "sequelize";
import { Worker, Household } from "../models/index.js";

export async function list(req, res) {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 50));
    const offset = (page - 1) * limit;
    const kemampuan = req.query.kemampuan;
    const q = req.query.q;

    const where = {};
    if (kemampuan && ["petani", "pembersih", "pengrajin"].includes(kemampuan)) {
      where.kemampuanUtama = kemampuan;
    }
    if (q) {
      where.nama = { [Op.like]: `%${q}%` };
    }

    const include = req.query.include === "household" ? [{ model: Household, as: "household" }] : [];

    const { rows, count } = await Worker.findAndCountAll({
      where,
      include,
      limit,
      offset,
      order: [["id", "ASC"]],
    });

    return res.json({
      data: rows,
      meta: { page, limit, total: count, totalPages: Math.ceil(count / limit) || 1 },
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Gagal memuat data pekerja" });
  }
}

export async function create(req, res) {
  try {
    const {
      nama,
      tanggalLahir,
      jenisKelamin,
      alamat,
      noTelepon,
      statusKeluarga,
      kemampuanUtama,
      householdId,
    } = req.body;

    if (!nama || !kemampuanUtama || !householdId) {
      return res.status(400).json({ message: "Nama, kemampuan utama, dan ID keluarga wajib diisi" });
    }

    const h = await Household.findByPk(householdId);
    if (!h) {
      return res.status(404).json({ message: "Keluarga tidak ditemukan" });
    }

    const worker = await Worker.create({
      nama,
      tanggalLahir: tanggalLahir || null,
      jenisKelamin: jenisKelamin || null,
      alamat: alamat || null,
      noTelepon: noTelepon || null,
      statusKeluarga: statusKeluarga || null,
      kemampuanUtama,
      householdId,
    });

    return res.status(201).json(worker);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Gagal menambah pekerja" });
  }
}

export async function update(req, res) {
  try {
    const worker = await Worker.findByPk(req.params.id);
    if (!worker) {
      return res.status(404).json({ message: "Pekerja tidak ditemukan" });
    }

    const {
      nama,
      tanggalLahir,
      jenisKelamin,
      alamat,
      noTelepon,
      statusKeluarga,
      kemampuanUtama,
      householdId,
    } = req.body;

    if (householdId && householdId !== worker.householdId) {
      const h = await Household.findByPk(householdId);
      if (!h) return res.status(404).json({ message: "Keluarga tidak ditemukan" });
    }

    await worker.update({
      nama: nama ?? worker.nama,
      tanggalLahir: tanggalLahir !== undefined ? tanggalLahir : worker.tanggalLahir,
      jenisKelamin: jenisKelamin !== undefined ? jenisKelamin : worker.jenisKelamin,
      alamat: alamat !== undefined ? alamat : worker.alamat,
      noTelepon: noTelepon !== undefined ? noTelepon : worker.noTelepon,
      statusKeluarga: statusKeluarga !== undefined ? statusKeluarga : worker.statusKeluarga,
      kemampuanUtama: kemampuanUtama ?? worker.kemampuanUtama,
      householdId: householdId ?? worker.householdId,
    });

    return res.json(worker);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Gagal memperbarui pekerja" });
  }
}

export async function remove(req, res) {
  try {
    const worker = await Worker.findByPk(req.params.id);
    if (!worker) {
      return res.status(404).json({ message: "Pekerja tidak ditemukan" });
    }
    await worker.destroy();
    return res.json({ message: "Pekerja berhasil dihapus" });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Gagal menghapus pekerja" });
  }
}
