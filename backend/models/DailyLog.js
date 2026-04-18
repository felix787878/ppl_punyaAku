import { DataTypes } from "sequelize";
import sequelize from "../config/database.js";

const DailyLog = sequelize.define(
  "DailyLog",
  {
    id: { type: DataTypes.INTEGER.UNSIGNED, primaryKey: true, autoIncrement: true },
    workerId: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
      references: { model: "workers", key: "id" },
    },
    scheduleId: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
      references: { model: "work_schedules", key: "id" },
    },
    tanggal: { type: DataTypes.DATEONLY, allowNull: false },
    hadir: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
    deskripsiAktivitas: { type: DataTypes.TEXT, allowNull: true },
    luasAreaDibersihkan: { type: DataTypes.FLOAT, allowNull: true },
    volumeSampah: { type: DataTypes.FLOAT, allowNull: true },
  },
  { tableName: "daily_logs", underscored: true }
);

export default DailyLog;
