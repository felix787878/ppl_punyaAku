import { Router } from "express";
import * as ctrl from "../controllers/programsController.js";
import { verifyToken, requireAdmin } from "../middleware/auth.js";

const router = Router();

router.get("/", verifyToken, ctrl.list);
router.post("/", verifyToken, requireAdmin, ctrl.create);
router.put("/:id", verifyToken, requireAdmin, ctrl.update);

export default router;
