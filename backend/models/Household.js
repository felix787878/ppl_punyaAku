import { DataTypes } from "sequelize";
import sequelize from "../config/database.js";

const Household = sequelize.define(
  "Household",
  {
    id: { type: DataTypes.INTEGER.UNSIGNED, primaryKey: true, autoIncrement: true },
    kepalaKeluarga: { type: DataTypes.STRING(160), allowNull: false },
    alamat: { type: DataTypes.TEXT, allowNull: false },
    rtRw: { type: DataTypes.STRING(32), allowNull: true },
    jumlahAnggota: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, defaultValue: 1 },
    pendapatanPerBulan: { type: DataTypes.DECIMAL(14, 2), allowNull: true },
  },
  { tableName: "households", underscored: true }
);

export default Household;
