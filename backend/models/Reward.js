import { DataTypes } from "sequelize";
import sequelize from "../config/database.js";

const Reward = sequelize.define(
  "Reward",
  {
    id: { type: DataTypes.INTEGER.UNSIGNED, primaryKey: true, autoIncrement: true },
    workerId: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
      references: { model: "workers", key: "id" },
    },
    jenisReward: { type: DataTypes.STRING(120), allowNull: false },
    kriteria: { type: DataTypes.TEXT, allowNull: true },
    tanggalDiberikan: { type: DataTypes.DATEONLY, allowNull: false },
  },
  { tableName: "rewards", underscored: true }
);

export default Reward;
