import { DataTypes } from "sequelize";
import sequelize from "../config/database.js";

const DistributionRecord = sequelize.define(
  "DistributionRecord",
  {
    id: { type: DataTypes.INTEGER.UNSIGNED, primaryKey: true, autoIncrement: true },
    inventoryItemId: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
      references: { model: "inventory_items", key: "id" },
    },
    householdId: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
      references: { model: "households", key: "id" },
    },
    jumlah: { type: DataTypes.FLOAT, allowNull: false },
    tanggalDistribusi: { type: DataTypes.DATEONLY, allowNull: false },
    tujuan: { type: DataTypes.STRING(255), allowNull: true },
  },
  { tableName: "distribution_records", underscored: true }
);

export default DistributionRecord;
