import express from "express";
import {
  createComplaint,
  getComplaints,
  trackComplaint,
  updateComplaintStatus
} from "../controllers/complaintController.js";
import { requireAuth } from "../middleware/auth.js";

const router = express.Router();

router.post("/", requireAuth, createComplaint);
router.get("/", requireAuth, getComplaints);
router.get("/track/:trackingId", trackComplaint);
router.patch("/:trackingId/status", requireAuth, updateComplaintStatus);

export default router;
