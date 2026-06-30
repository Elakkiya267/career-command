import { Router } from "express";
import { docController } from "../controllers/docController.js";

const router = Router();

router.get("/", docController.getDocs);
router.post("/", docController.createDoc);
router.delete("/:id", docController.deleteDoc);

export default router;
