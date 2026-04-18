import { MicroProgram } from "../models/index.js";

export async function list(_req, res) {
  try {
    const programs = await MicroProgram.findAll({ order: [["id", "ASC"]] });
    return res.json(programs);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Gagal memuat program" });
  }
}

export async function create(req, res) {
  try {
    const { namaProgram, jenisProgram, deskripsi, tanggalMulai, tanggalSelesai, status } = req.body;
    if (!namaProgram || !jenisProgram) {
      return res.status(400).json({ message: "Nama program dan jenis program wajib diisi" });
    }
    const program = await MicroProgram.create({
      namaProgram,
      jenisProgram,
      deskripsi: deskripsi || null,
      tanggalMulai: tanggalMulai || null,
      tanggalSelesai: tanggalSelesai || null,
      status: status || "draft",
    });
    return res.status(201).json(program);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Gagal membuat program" });
  }
}

export async function update(req, res) {
  try {
    const program = await MicroProgram.findByPk(req.params.id);
    if (!program) {
      return res.status(404).json({ message: "Program tidak ditemukan" });
    }
    const { namaProgram, jenisProgram, deskripsi, tanggalMulai, tanggalSelesai, status } = req.body;
    await program.update({
      namaProgram: namaProgram ?? program.namaProgram,
      jenisProgram: jenisProgram ?? program.jenisProgram,
      deskripsi: deskripsi !== undefined ? deskripsi : program.deskripsi,
      tanggalMulai: tanggalMulai !== undefined ? tanggalMulai : program.tanggalMulai,
      tanggalSelesai: tanggalSelesai !== undefined ? tanggalSelesai : program.tanggalSelesai,
      status: status ?? program.status,
    });
    return res.json(program);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Gagal memperbarui program" });
  }
}
