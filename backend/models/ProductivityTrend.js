import { DataTypes } from "sequelize";
import sequelize from "../config/database.js";

const ProductivityTrend = sequelize.define(
  "ProductivityTrend",
  {
    id: { type: DataTypes.INTEGER.UNSIGNED, primaryKey: true, autoIncrement: true },
    workerId: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
      references: { model: "workers", key: "id" },
    },
    periodeMulai: { type: DataTypes.DATEONLY, allowNull: false },
    periodeSelesai: { type: DataTypes.DATEONLY, allowNull: false },
    jumlahTugasSelesai: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, defaultValue: 0 },
    totalUpah: { type: DataTypes.FLOAT, allowNull: false, defaultValue: 0 },
  },
  { tableName: "productivity_trends", underscored: true }
);

export default ProductivityTrend;
