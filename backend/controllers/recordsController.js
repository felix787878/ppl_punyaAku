import { ProductionRecord, DistributionRecord, MicroProgram, WorkArea, InventoryItem, Household } from "../models/index.js";

export async function listProduction(_req, res) {
  try {
    const rows = await ProductionRecord.findAll({
      order: [["tanggalProduksi", "DESC"]],
      include: [
        { model: MicroProgram, as: "program", attributes: ["id", "namaProgram"] },
        { model: WorkArea, as: "workArea", attributes: ["id", "namaArea"] },
        { model: InventoryItem, as: "inventoryItem", attributes: ["id", "namaItem"] },
      ],
    });
    return res.json(rows);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Gagal memuat catatan produksi" });
  }
}

export async function listDistribution(_req, res) {
  try {
    const rows = await DistributionRecord.findAll({
      order: [["tanggalDistribusi", "DESC"]],
      include: [
        { model: InventoryItem, as: "inventoryItem", attributes: ["id", "namaItem"] },
        { model: Household, as: "household", attributes: ["id", "kepalaKeluarga", "alamat"] },
      ],
    });
    return res.json(rows);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Gagal memuat catatan distribusi" });
  }
}
