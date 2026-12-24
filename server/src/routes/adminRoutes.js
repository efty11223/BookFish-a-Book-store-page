import { Router } from "express";
import { listAllOrders, updateOrderStatus } from "../controllers/orderController.js";
import {
  listUsers,
  updateUserRole,
} from "../controllers/adminUserController.js";
import { requireAdmin, requireAuth } from "../middleware/auth.js";
import { asyncHandler } from "../middleware/asyncHandler.js";

const router = Router();
router.use(requireAuth, requireAdmin);
router.get("/orders", asyncHandler(listAllOrders));
router.put("/orders/:id", asyncHandler(updateOrderStatus));
router.get("/users", asyncHandler(listUsers));
router.patch("/users/:id/role", asyncHandler(updateUserRole));

export default router;
