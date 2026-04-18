import { InventoryItem } from "../models/index.js";

export async function list(_req, res) {
  try {
    const items = await InventoryItem.findAll({ order: [["id", "ASC"]] });
    return res.json(items);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Gagal memuat inventaris" });
  }
}

export async function create(req, res) {
  try {
    const { namaItem, kategori, satuan, stokSaatIni } = req.body;
    if (!namaItem || !satuan) {
      return res.status(400).json({ message: "Nama item dan satuan wajib diisi" });
    }
    const item = await InventoryItem.create({
      namaItem,
      kategori: kategori || null,
      satuan,
      stokSaatIni: stokSaatIni != null ? Number(stokSaatIni) : 0,
    });
    return res.status(201).json(item);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Gagal menambah item" });
  }
}

export async function update(req, res) {
  try {
    const item = await InventoryItem.findByPk(req.params.id);
    if (!item) {
      return res.status(404).json({ message: "Item tidak ditemukan" });
    }
    const { namaItem, kategori, satuan, stokSaatIni } = req.body;
    await item.update({
      namaItem: namaItem ?? item.namaItem,
      kategori: kategori !== undefined ? kategori : item.kategori,
      satuan: satuan ?? item.satuan,
      stokSaatIni: stokSaatIni != null ? Number(stokSaatIni) : item.stokSaatIni,
    });
    return res.json(item);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Gagal memperbarui item" });
  }
}

export async function remove(req, res) {
  try {
    const item = await InventoryItem.findByPk(req.params.id);
    if (!item) {
      return res.status(404).json({ message: "Item tidak ditemukan" });
    }
    await item.destroy();
    return res.json({ message: "Item dihapus" });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Gagal menghapus item" });
  }
}
