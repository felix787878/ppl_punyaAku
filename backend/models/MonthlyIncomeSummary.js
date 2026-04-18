import { DataTypes } from "sequelize";
import sequelize from "../config/database.js";

const MonthlyIncomeSummary = sequelize.define(
  "MonthlyIncomeSummary",
  {
    id: { type: DataTypes.INTEGER.UNSIGNED, primaryKey: true, autoIncrement: true },
    workerId: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
      references: { model: "workers", key: "id" },
    },
    tahun: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
    bulan: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
    totalUpah: { type: DataTypes.FLOAT, allowNull: false, defaultValue: 0 },
  },
  {
    tableName: "monthly_income_summaries",
    underscored: true,
    indexes: [{ unique: true, fields: ["worker_id", "tahun", "bulan"] }],
  }
);

export default MonthlyIncomeSummary;
