import { DataTypes } from "sequelize";
import sequelize from "../config/database.js";

const FieldIssue = sequelize.define(
  "FieldIssue",
  {
    id: { type: DataTypes.INTEGER.UNSIGNED, primaryKey: true, autoIncrement: true },
    scheduleId: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
      references: { model: "work_schedules", key: "id" },
    },
    reportedByUserId: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
      references: { model: "users", key: "id" },
    },
    tanggal: { type: DataTypes.DATEONLY, allowNull: false },
    deskripsiMasalah: { type: DataTypes.TEXT, allowNull: false },
    status: {
      type: DataTypes.ENUM("open", "resolved"),
      allowNull: false,
      defaultValue: "open",
    },
  },
  { tableName: "field_issues", underscored: true }
);

export default FieldIssue;
