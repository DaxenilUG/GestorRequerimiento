import { Router } from "express";
import {
  createProject,
  listProjects,
  removeProject,
  updateProject
} from "../controllers/projectController.js";

const router = Router();

router.get("/", listProjects);
router.post("/", createProject);
router.put("/:id", updateProject);
router.delete("/:id", removeProject);

export default router;
