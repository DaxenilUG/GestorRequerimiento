import { Router } from "express";
import {
  createProject,
  listMyProjects,
  listPendingProjects,
  listProjectHistory,
  listProjects,
  removeProject,
  updateProject
} from "../controllers/projectController.js";

const router = Router();

router.get("/my-projects", listMyProjects);
router.get("/history", listProjectHistory);
router.get("/pending", listPendingProjects);
router.get("/", listProjects);
router.post("/", createProject);
router.put("/:id", updateProject);
router.delete("/:id", removeProject);

export default router;
