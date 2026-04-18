import { DataTypes } from "sequelize";
import sequelize from "../config/database.js";

const ProgramAssignment = sequelize.define(
  "ProgramAssignment",
  {
    id: { type: DataTypes.INTEGER.UNSIGNED, primaryKey: true, autoIncrement: true },
    workerId: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
      references: { model: "workers", key: "id" },
    },
    programId: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
      references: { model: "micro_programs", key: "id" },
    },
    tanggalMulai: { type: DataTypes.DATEONLY, allowNull: true },
    tanggalSelesai: { type: DataTypes.DATEONLY, allowNull: true },
    status: { type: DataTypes.STRING(64), allowNull: true },
  },
  { tableName: "program_assignments", underscored: true }
);

export default ProgramAssignment;
