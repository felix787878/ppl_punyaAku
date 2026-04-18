import { Router } from "express";
import * as ctrl from "../controllers/schedulesController.js";
import { verifyToken, requireAdmin } from "../middleware/auth.js";

const router = Router();

router.get("/week", verifyToken, ctrl.week);
router.get("/", verifyToken, ctrl.list);
router.post("/", verifyToken, requireAdmin, ctrl.create);

export default router;
