import { Router } from "express";
import authRoutes from "./authRoutes.js";
import adminRoutes from "./adminRoutes.js";
import workersRoutes from "./workersRoutes.js";
import programsRoutes from "./programsRoutes.js";
import schedulesRoutes from "./schedulesRoutes.js";
import dailyLogsRoutes from "./dailyLogsRoutes.js";
import workEvidenceRoutes from "./workEvidenceRoutes.js";
import incentivesRoutes from "./incentivesRoutes.js";
import inventoryRoutes from "./inventoryRoutes.js";
import dashboardRoutes from "./dashboardRoutes.js";
import workAreasRoutes from "./workAreasRoutes.js";
import educationRoutes from "./educationRoutes.js";
import fieldIssuesRoutes from "./fieldIssuesRoutes.js";
import * as recordsCtrl from "../controllers/recordsController.js";
import { verifyToken } from "../middleware/auth.js";

const router = Router();

router.use("/auth", authRoutes);
router.use("/admin", adminRoutes);

router.use("/workers", workersRoutes);
router.use("/programs", programsRoutes);
router.use("/schedules", schedulesRoutes);
router.use("/daily-logs", dailyLogsRoutes);
router.use("/work-evidence", workEvidenceRoutes);
router.use("/incentives", incentivesRoutes);
router.use("/inventory", inventoryRoutes);
router.use("/dashboard", dashboardRoutes);
router.use("/work-areas", workAreasRoutes);
router.use("/education", educationRoutes);
router.use("/field-issues", fieldIssuesRoutes);

router.get("/production-records", verifyToken, recordsCtrl.listProduction);
router.get("/distribution-records", verifyToken, recordsCtrl.listDistribution);

router.get("/health", (_req, res) => {
  res.json({ ok: true, service: "work4village-api" });
});

export default router;
