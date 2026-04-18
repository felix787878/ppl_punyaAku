import { DataTypes } from "sequelize";
import sequelize from "../config/database.js";

const ProductionRecord = sequelize.define(
  "ProductionRecord",
  {
    id: { type: DataTypes.INTEGER.UNSIGNED, primaryKey: true, autoIncrement: true },
    programId: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
      references: { model: "micro_programs", key: "id" },
    },
    workAreaId: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
      references: { model: "work_areas", key: "id" },
    },
    inventoryItemId: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
      references: { model: "inventory_items", key: "id" },
    },
    jumlah: { type: DataTypes.FLOAT, allowNull: false },
    tanggalProduksi: { type: DataTypes.DATEONLY, allowNull: false },
  },
  { tableName: "production_records", underscored: true }
);

export default ProductionRecord;
