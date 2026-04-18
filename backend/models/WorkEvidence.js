import { DataTypes } from "sequelize";
import sequelize from "../config/database.js";

const WorkEvidence = sequelize.define(
  "WorkEvidence",
  {
    id: { type: DataTypes.INTEGER.UNSIGNED, primaryKey: true, autoIncrement: true },
    dailyLogId: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
      references: { model: "daily_logs", key: "id" },
    },
    jenis: {
      type: DataTypes.ENUM("before", "after"),
      allowNull: false,
    },
    filePath: { type: DataTypes.STRING(512), allowNull: false },
    uploadedAt: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
    validatedByUserId: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: true,
      references: { model: "users", key: "id" },
    },
    statusValidasi: {
      type: DataTypes.ENUM("pending", "approved", "rejected"),
      allowNull: false,
      defaultValue: "pending",
    },
    catatanValidasi: { type: DataTypes.TEXT, allowNull: true },
  },
  { tableName: "work_evidence", underscored: true }
);

export default WorkEvidence;
