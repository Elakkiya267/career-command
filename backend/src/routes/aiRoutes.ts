import { Router } from "express";
import multer from "multer";
import { aiController } from "../controllers/aiController.js";

const upload = multer({
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB file size limit
  },
});

const router = Router();

// Routes
router.post("/analyze-resume", upload.single("resume"), aiController.analyzeResume);
router.post("/parse-jd", aiController.parseJobDescription);
router.post("/message", aiController.generateRecruiterMessage);
router.post("/prepare-interview", aiController.prepareInterview);
router.get("/history", aiController.getAnalysisHistory);

export default router;
