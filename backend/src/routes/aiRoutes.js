import express from "express";
import { classifyWithAi } from "../controllers/aiController.js";

const router = express.Router();

router.post("/classify", classifyWithAi);

export default router;
