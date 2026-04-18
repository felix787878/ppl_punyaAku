import sequelize from "../config/database.js";
import User from "./User.js";
import Household from "./Household.js";
import Worker from "./Worker.js";
import MicroProgram from "./MicroProgram.js";
import WorkArea from "./WorkArea.js";
import ProgramAssignment from "./ProgramAssignment.js";
import WorkSchedule from "./WorkSchedule.js";
import ScheduleAssignment from "./ScheduleAssignment.js";
import DailyLog from "./DailyLog.js";
import FieldIssue from "./FieldIssue.js";
import WorkEvidence from "./WorkEvidence.js";
import IncentiveRecord from "./IncentiveRecord.js";
import MonthlyIncomeSummary from "./MonthlyIncomeSummary.js";
import Reward from "./Reward.js";
import InventoryItem from "./InventoryItem.js";
import ProductionRecord from "./ProductionRecord.js";
import DistributionRecord from "./DistributionRecord.js";
import EducationContent from "./EducationContent.js";
import ProgramStat from "./ProgramStat.js";
import ProductivityTrend from "./ProductivityTrend.js";

function associate() {
  Household.hasMany(Worker, { foreignKey: "household_id", as: "workers" });
  Worker.belongsTo(Household, { foreignKey: "household_id", as: "household" });

  Worker.hasMany(ProgramAssignment, { foreignKey: "worker_id", as: "programAssignments" });
  MicroProgram.hasMany(ProgramAssignment, { foreignKey: "program_id", as: "programAssignments" });
  ProgramAssignment.belongsTo(Worker, { foreignKey: "worker_id", as: "worker" });
  ProgramAssignment.belongsTo(MicroProgram, { foreignKey: "program_id", as: "program" });

  MicroProgram.hasMany(WorkSchedule, { foreignKey: "program_id", as: "workSchedules" });
  WorkArea.hasMany(WorkSchedule, { foreignKey: "work_area_id", as: "workSchedules" });
  WorkSchedule.belongsTo(MicroProgram, { foreignKey: "program_id", as: "program" });
  WorkSchedule.belongsTo(WorkArea, { foreignKey: "work_area_id", as: "workArea" });

  Worker.belongsToMany(WorkSchedule, {
    through: ScheduleAssignment,
    foreignKey: "worker_id",
    otherKey: "schedule_id",
    as: "schedules",
  });
  WorkSchedule.belongsToMany(Worker, {
    through: ScheduleAssignment,
    foreignKey: "schedule_id",
    otherKey: "worker_id",
    as: "assignedWorkers",
  });
  ScheduleAssignment.belongsTo(Worker, { foreignKey: "worker_id", as: "worker" });
  ScheduleAssignment.belongsTo(WorkSchedule, { foreignKey: "schedule_id", as: "schedule" });

  Worker.hasMany(DailyLog, { foreignKey: "worker_id", as: "dailyLogs" });
  WorkSchedule.hasMany(DailyLog, { foreignKey: "schedule_id", as: "dailyLogs" });
  DailyLog.belongsTo(Worker, { foreignKey: "worker_id", as: "worker" });
  DailyLog.belongsTo(WorkSchedule, { foreignKey: "schedule_id", as: "schedule" });

  WorkSchedule.hasMany(FieldIssue, { foreignKey: "schedule_id", as: "fieldIssues" });
  User.hasMany(FieldIssue, { foreignKey: "reported_by_user_id", as: "reportedFieldIssues" });
  FieldIssue.belongsTo(WorkSchedule, { foreignKey: "schedule_id", as: "schedule" });
  FieldIssue.belongsTo(User, { foreignKey: "reported_by_user_id", as: "reporter" });

  DailyLog.hasMany(WorkEvidence, { foreignKey: "daily_log_id", as: "evidence" });
  User.hasMany(WorkEvidence, { foreignKey: "validated_by_user_id", as: "validatedEvidence" });
  WorkEvidence.belongsTo(DailyLog, { foreignKey: "daily_log_id", as: "dailyLog" });
  WorkEvidence.belongsTo(User, { foreignKey: "validated_by_user_id", as: "validator" });

  Worker.hasMany(IncentiveRecord, { foreignKey: "worker_id", as: "incentiveRecords" });
  DailyLog.hasMany(IncentiveRecord, { foreignKey: "daily_log_id", as: "incentiveRecords" });
  IncentiveRecord.belongsTo(Worker, { foreignKey: "worker_id", as: "worker" });
  IncentiveRecord.belongsTo(DailyLog, { foreignKey: "daily_log_id", as: "dailyLog" });

  Worker.hasMany(MonthlyIncomeSummary, { foreignKey: "worker_id", as: "monthlyIncomeSummaries" });
  MonthlyIncomeSummary.belongsTo(Worker, { foreignKey: "worker_id", as: "worker" });

  Worker.hasMany(Reward, { foreignKey: "worker_id", as: "rewards" });
  Reward.belongsTo(Worker, { foreignKey: "worker_id", as: "worker" });

  MicroProgram.hasMany(ProductionRecord, { foreignKey: "program_id", as: "productionRecords" });
  WorkArea.hasMany(ProductionRecord, { foreignKey: "work_area_id", as: "productionRecords" });
  InventoryItem.hasMany(ProductionRecord, { foreignKey: "inventory_item_id", as: "productionRecords" });
  ProductionRecord.belongsTo(MicroProgram, { foreignKey: "program_id", as: "program" });
  ProductionRecord.belongsTo(WorkArea, { foreignKey: "work_area_id", as: "workArea" });
  ProductionRecord.belongsTo(InventoryItem, { foreignKey: "inventory_item_id", as: "inventoryItem" });

  InventoryItem.hasMany(DistributionRecord, { foreignKey: "inventory_item_id", as: "distributionRecords" });
  Household.hasMany(DistributionRecord, { foreignKey: "household_id", as: "distributionRecords" });
  DistributionRecord.belongsTo(InventoryItem, { foreignKey: "inventory_item_id", as: "inventoryItem" });
  DistributionRecord.belongsTo(Household, { foreignKey: "household_id", as: "household" });

  MicroProgram.hasMany(ProgramStat, { foreignKey: "program_id", as: "programStats" });
  ProgramStat.belongsTo(MicroProgram, { foreignKey: "program_id", as: "program" });

  Worker.hasMany(ProductivityTrend, { foreignKey: "worker_id", as: "productivityTrends" });
  ProductivityTrend.belongsTo(Worker, { foreignKey: "worker_id", as: "worker" });
}

associate();

const models = {
  sequelize,
  User,
  Household,
  Worker,
  MicroProgram,
  WorkArea,
  ProgramAssignment,
  WorkSchedule,
  ScheduleAssignment,
  DailyLog,
  FieldIssue,
  WorkEvidence,
  IncentiveRecord,
  MonthlyIncomeSummary,
  Reward,
  InventoryItem,
  ProductionRecord,
  DistributionRecord,
  EducationContent,
  ProgramStat,
  ProductivityTrend,
};

export {
  sequelize,
  User,
  Household,
  Worker,
  MicroProgram,
  WorkArea,
  ProgramAssignment,
  WorkSchedule,
  ScheduleAssignment,
  DailyLog,
  FieldIssue,
  WorkEvidence,
  IncentiveRecord,
  MonthlyIncomeSummary,
  Reward,
  InventoryItem,
  ProductionRecord,
  DistributionRecord,
  EducationContent,
  ProgramStat,
  ProductivityTrend,
};
export default models;
