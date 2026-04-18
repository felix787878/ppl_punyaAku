import { DataTypes } from "sequelize";
import sequelize from "../config/database.js";

const WorkSchedule = sequelize.define(
  "WorkSchedule",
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
    tanggal: { type: DataTypes.DATEONLY, allowNull: false },
    jamMulai: { type: DataTypes.TIME, allowNull: false },
    jamSelesai: { type: DataTypes.TIME, allowNull: false },
    shiftLabel: { type: DataTypes.STRING(120), allowNull: true },
  },
  { tableName: "work_schedules", underscored: true }
);

export default WorkSchedule;
