import { DataTypes } from "sequelize";
import sequelize from "../config/database.js";

const ScheduleAssignment = sequelize.define(
  "ScheduleAssignment",
  {
    id: { type: DataTypes.INTEGER.UNSIGNED, primaryKey: true, autoIncrement: true },
    workerId: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
      references: { model: "workers", key: "id" },
    },
    scheduleId: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
      references: { model: "work_schedules", key: "id" },
    },
  },
  { tableName: "schedule_assignments", underscored: true }
);

export default ScheduleAssignment;
