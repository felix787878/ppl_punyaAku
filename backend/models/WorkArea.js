import { DataTypes } from "sequelize";
import sequelize from "../config/database.js";

const WorkArea = sequelize.define(
  "WorkArea",
  {
    id: { type: DataTypes.INTEGER.UNSIGNED, primaryKey: true, autoIncrement: true },
    namaArea: { type: DataTypes.STRING(160), allowNull: false },
    deskripsi: { type: DataTypes.TEXT, allowNull: true },
    latitude: { type: DataTypes.FLOAT, allowNull: false },
    longitude: { type: DataTypes.FLOAT, allowNull: false },
  },
  { tableName: "work_areas", underscored: true }
);

export default WorkArea;
