import { Router } from "express";
import {
  createProvider,
  listProviders,
  removeProvider,
  updateProvider
} from "../controllers/providerController.js";

const router = Router();

router.get("/", listProviders);
router.post("/", createProvider);
router.put("/:id", updateProvider);
router.delete("/:id", removeProvider);

export default router;
