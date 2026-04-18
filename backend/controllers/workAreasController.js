import { WorkArea } from "../models/index.js";

export async function list(_req, res) {
  try {
    const areas = await WorkArea.findAll({ order: [["id", "ASC"]] });
    return res.json(areas);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Gagal memuat area kerja" });
  }
}

export async function create(req, res) {
  try {
    const { namaArea, deskripsi, latitude, longitude } = req.body;
    if (namaArea == null || latitude == null || longitude == null) {
      return res.status(400).json({ message: "Nama area dan koordinat wajib diisi" });
    }
    const area = await WorkArea.create({
      namaArea,
      deskripsi: deskripsi || null,
      latitude: Number(latitude),
      longitude: Number(longitude),
    });
    return res.status(201).json(area);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Gagal menambah area kerja" });
  }
}
