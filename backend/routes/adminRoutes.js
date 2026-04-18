import { Router } from "express";
import { requireAdmin, verifyToken } from "../middleware/auth.js";

const router = Router();

router.get("/ping", verifyToken, requireAdmin, (_req, res) => {
  res.json({ ok: true, scope: "admin" });
});

export default router;
