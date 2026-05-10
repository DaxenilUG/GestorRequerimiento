import { Router } from "express";
import {
  approveOrder,
  createOrder,
  downloadOrderExcel,
  getApprovalBoard,
  listGlobalOrders,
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
router.get("/global-history", listGlobalOrders);
router.get("/history", listGlobalOrders);
router.get("/summary", getOrderSummary);
router.get("/purchase-board", getPurchaseBoard);
router.get("/approval-board", getApprovalBoard);
router.get("/management-kpis", getManagementDashboard);
router.get("/:id(\\d+)/excel", downloadOrderExcel);
router.get("/:id(\\d+)", getOrderDetail);
router.post("/", createOrder);
router.put("/:id(\\d+)", updateOrder);
router.put("/:id(\\d+)/quote", quoteOrder);
router.put("/:id(\\d+)/approve", approveOrder);
router.put("/:id(\\d+)/reject", rejectOrder);
router.put("/:id(\\d+)/purchase", markPurchasedOrder);
router.put("/:id(\\d+)/deliveries", registerDeliveries);

export default router;
