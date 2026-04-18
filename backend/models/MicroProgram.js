import { DataTypes } from "sequelize";
import sequelize from "../config/database.js";

const MicroProgram = sequelize.define(
  "MicroProgram",
  {
    id: { type: DataTypes.INTEGER.UNSIGNED, primaryKey: true, autoIncrement: true },
    namaProgram: { type: DataTypes.STRING(200), allowNull: false },
    jenisProgram: { type: DataTypes.STRING(64), allowNull: false },
    deskripsi: { type: DataTypes.TEXT, allowNull: true },
    tanggalMulai: { type: DataTypes.DATEONLY, allowNull: true },
    tanggalSelesai: { type: DataTypes.DATEONLY, allowNull: true },
    status: {
      type: DataTypes.ENUM("aktif", "selesai", "draft"),
      allowNull: false,
      defaultValue: "draft",
    },
  },
  { tableName: "micro_programs", underscored: true }
);

export default MicroProgram;
