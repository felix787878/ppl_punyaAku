import { EducationContent } from "../models/index.js";

export async function list(_req, res) {
  try {
    const rows = await EducationContent.findAll({ order: [["publishedAt", "DESC"], ["id", "DESC"]] });
    return res.json(rows);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Gagal memuat materi edukasi" });
  }
}

export async function create(req, res) {
  try {
    const { judul, kategori, isi, mediaUrl, publishedAt } = req.body;
    if (!judul || !kategori) {
      return res.status(400).json({ message: "Judul dan kategori wajib diisi" });
    }
    const row = await EducationContent.create({
      judul,
      kategori,
      isi: isi || null,
      mediaUrl: mediaUrl || null,
      publishedAt: publishedAt || new Date(),
    });
    return res.status(201).json(row);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Gagal menambah materi edukasi" });
  }
}
