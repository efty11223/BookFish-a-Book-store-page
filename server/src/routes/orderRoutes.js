import { Router } from "express";
import { createOrder, getOrder, listOrders } from "../controllers/orderController.js";
import { asyncHandler } from "../middleware/asyncHandler.js";

const router = Router();
router.post("/", asyncHandler(createOrder));
router.get("/", asyncHandler(listOrders));
router.get("/:id", asyncHandler(getOrder));

export default router;
