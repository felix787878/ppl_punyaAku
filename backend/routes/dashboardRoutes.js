import { Router } from "express";
import * as ctrl from "../controllers/dashboardController.js";
import { verifyToken } from "../middleware/auth.js";

const router = Router();

router.get("/stats", verifyToken, ctrl.stats);
router.get("/map-areas", verifyToken, ctrl.mapAreas);

export default router;
