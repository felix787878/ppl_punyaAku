import { DataTypes } from "sequelize";
import sequelize from "../config/database.js";

const InventoryItem = sequelize.define(
  "InventoryItem",
  {
    id: { type: DataTypes.INTEGER.UNSIGNED, primaryKey: true, autoIncrement: true },
    namaItem: { type: DataTypes.STRING(160), allowNull: false },
    kategori: { type: DataTypes.STRING(120), allowNull: true },
    satuan: { type: DataTypes.STRING(32), allowNull: false },
    stokSaatIni: { type: DataTypes.FLOAT, allowNull: false, defaultValue: 0 },
  },
  { tableName: "inventory_items", underscored: true }
);

export default InventoryItem;
