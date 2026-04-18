import { DataTypes } from "sequelize";
import sequelize from "../config/database.js";

const Worker = sequelize.define(
  "Worker",
  {
    id: { type: DataTypes.INTEGER.UNSIGNED, primaryKey: true, autoIncrement: true },
    nama: { type: DataTypes.STRING(160), allowNull: false },
    tanggalLahir: { type: DataTypes.DATEONLY, allowNull: true },
    jenisKelamin: { type: DataTypes.STRING(20), allowNull: true },
    alamat: { type: DataTypes.TEXT, allowNull: true },
    noTelepon: { type: DataTypes.STRING(32), allowNull: true },
    statusKeluarga: { type: DataTypes.STRING(64), allowNull: true },
    kemampuanUtama: {
      type: DataTypes.ENUM("petani", "pembersih", "pengrajin"),
      allowNull: false,
    },
    householdId: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
      references: { model: "households", key: "id" },
    },
  },
  {
    tableName: "workers",
    underscored: true,
    timestamps: true,
    updatedAt: false,
  }
);

export default Worker;
