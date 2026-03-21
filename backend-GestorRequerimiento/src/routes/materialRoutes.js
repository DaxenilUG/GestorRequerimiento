import { Router } from "express";
import {
  createMaterial,
  listMaterials,
  removeMaterial,
  updateMaterial
} from "../controllers/materialController.js";

const router = Router();

router.get("/", listMaterials);
router.post("/", createMaterial);
router.put("/:id", updateMaterial);
router.delete("/:id", removeMaterial);

export default router;
