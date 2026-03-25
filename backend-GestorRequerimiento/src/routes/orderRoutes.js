import { Router } from "express";
import {
  approveOrder,
  createOrder,
  downloadOrderExcel,
  getApprovalBoard,
  getManagementDashboard,
  getOrderDetail,
  getOrderSummary,
  getPurchaseBoard,
  listOrders,
  markPurchasedOrder,
  quoteOrder,
  rejectOrder,
  registerDeliveries,
  updateOrder
} from "../controllers/orderController.js";

const router = Router();

router.get("/", listOrders);
router.get("/summary", getOrderSummary);
router.get("/purchase-board", getPurchaseBoard);
router.get("/approval-board", getApprovalBoard);
router.get("/management-kpis", getManagementDashboard);
router.get("/:id/excel", downloadOrderExcel);
router.get("/:id", getOrderDetail);
router.post("/", createOrder);
router.put("/:id", updateOrder);
router.put("/:id/quote", quoteOrder);
router.put("/:id/approve", approveOrder);
router.put("/:id/reject", rejectOrder);
router.put("/:id/purchase", markPurchasedOrder);
router.put("/:id/deliveries", registerDeliveries);

export default router;
