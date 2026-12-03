import { Router } from "express";
import { listAllOrders, updateOrderStatus } from "../controllers/orderController.js";
import { requireAdmin, requireAuth } from "../middleware/auth.js";
import { asyncHandler } from "../middleware/asyncHandler.js";

const router = Router();
router.use(requireAuth, requireAdmin);
router.get("/orders", asyncHandler(listAllOrders));
router.put("/orders/:id", asyncHandler(updateOrderStatus));

export default router;
