import { Router } from "express";
import { addToCart, getCart, removeCartItem, updateCartItem } from "../controllers/cartController.js";
import { asyncHandler } from "../middleware/asyncHandler.js";

const router = Router();
router.get("/", asyncHandler(getCart));
router.post("/", asyncHandler(addToCart));
router.put("/:bookId", asyncHandler(updateCartItem));
router.delete("/:bookId", asyncHandler(removeCartItem));

export default router;
