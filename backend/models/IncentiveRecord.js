import { DataTypes } from "sequelize";
import sequelize from "../config/database.js";

const IncentiveRecord = sequelize.define(
  "IncentiveRecord",
  {
    id: { type: DataTypes.INTEGER.UNSIGNED, primaryKey: true, autoIncrement: true },
    workerId: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
      references: { model: "workers", key: "id" },
    },
    dailyLogId: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
      references: { model: "daily_logs", key: "id" },
    },
    nominalUpah: { type: DataTypes.FLOAT, allowNull: false },
    jenisInsentif: { type: DataTypes.STRING(120), allowNull: true },
    periodeTanggal: { type: DataTypes.DATEONLY, allowNull: true },
    status: {
      type: DataTypes.ENUM("pending", "paid"),
      allowNull: false,
      defaultValue: "pending",
    },
  },
  { tableName: "incentive_records", underscored: true }
);

export default IncentiveRecord;
