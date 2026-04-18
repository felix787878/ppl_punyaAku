import { Router } from "express";
import * as ctrl from "../controllers/educationController.js";
import { verifyToken, requireAdmin } from "../middleware/auth.js";

const router = Router();

router.get("/", verifyToken, ctrl.list);
router.post("/", verifyToken, requireAdmin, ctrl.create);

export default router;
