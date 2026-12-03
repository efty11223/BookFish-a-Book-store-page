import { Router } from "express";
import { getBook, listBooks } from "../controllers/bookController.js";
import { asyncHandler } from "../middleware/asyncHandler.js";

const router = Router();
router.get("/", asyncHandler(listBooks));
router.get("/search", asyncHandler(listBooks));
router.get("/:id", asyncHandler(getBook));

export default router;
