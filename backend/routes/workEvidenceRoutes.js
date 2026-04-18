import { Router } from "express";
import * as ctrl from "../controllers/workEvidenceController.js";
import { verifyToken, requireAdmin } from "../middleware/auth.js";
import { uploadEvidence } from "../middleware/upload.js";

const router = Router();

router.get("/", verifyToken, ctrl.list);

router.post(
  "/",
  verifyToken,
  (req, res, next) => {
    uploadEvidence.single("photo")(req, res, (err) => {
      if (err) {
        return res.status(400).json({ message: err.message || "Unggah file gagal" });
      }
      next();
    });
  },
  ctrl.create
);

router.put("/:id/validate", verifyToken, requireAdmin, ctrl.validateEvidence);

export default router;
