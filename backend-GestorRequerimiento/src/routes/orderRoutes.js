import { Router } from "express";
import {
  createOrder,
  downloadOrderExcel,
  getOrderDetail,
  getOrderSummary,
  listOrders
} from "../controllers/orderController.js";

const router = Router();

router.get("/", listOrders);
router.get("/summary", getOrderSummary);
router.get("/:id/excel", downloadOrderExcel);
router.get("/:id", getOrderDetail);
router.post("/", createOrder);

export default router;
