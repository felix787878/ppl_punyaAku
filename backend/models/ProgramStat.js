import { DataTypes } from "sequelize";
import sequelize from "../config/database.js";

const ProgramStat = sequelize.define(
  "ProgramStat",
  {
    id: { type: DataTypes.INTEGER.UNSIGNED, primaryKey: true, autoIncrement: true },
    programId: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
      references: { model: "micro_programs", key: "id" },
    },
    periodeTanggal: { type: DataTypes.DATEONLY, allowNull: false },
    totalPekerjaAktif: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, defaultValue: 0 },
    totalLuasArea: { type: DataTypes.FLOAT, allowNull: true },
    totalVolumeSampah: { type: DataTypes.FLOAT, allowNull: true },
    totalProduksi: { type: DataTypes.FLOAT, allowNull: true },
  },
  { tableName: "program_stats", underscored: true }
);

export default ProgramStat;
