import { Router } from "express";
import * as ctrl from "../controllers/fieldIssuesController.js";
import { verifyToken } from "../middleware/auth.js";

const router = Router();

router.get("/", verifyToken, ctrl.list);
router.post("/", verifyToken, ctrl.create);

export default router;
