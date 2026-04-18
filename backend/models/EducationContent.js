import { DataTypes } from "sequelize";
import sequelize from "../config/database.js";

const EducationContent = sequelize.define(
  "EducationContent",
  {
    id: { type: DataTypes.INTEGER.UNSIGNED, primaryKey: true, autoIncrement: true },
    judul: { type: DataTypes.STRING(200), allowNull: false },
    kategori: { type: DataTypes.STRING(64), allowNull: false },
    isi: { type: DataTypes.TEXT("long"), allowNull: true },
    mediaUrl: { type: DataTypes.STRING(512), allowNull: true },
    publishedAt: { type: DataTypes.DATE, allowNull: true },
  },
  { tableName: "education_contents", underscored: true }
);

export default EducationContent;
