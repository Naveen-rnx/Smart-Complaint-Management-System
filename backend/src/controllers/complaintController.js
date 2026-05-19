import { isDbConnected } from "../config/db.js";
import { memoryComplaints } from "../data/memoryStore.js";
import Complaint from "../models/Complaint.js";
import { classifyComplaint } from "../utils/classifyComplaint.js";

function trackingId() {
  return `CMP-${Date.now().toString().slice(-6)}`;
}

export async function createComplaint(req, res, next) {
  try {
    const { title, description } = req.body;
    if (!title || !description) {
      return res.status(400).json({ message: "Title and description are required." });
    }

    const ai = classifyComplaint({ title, description });
    const payload = {
      trackingId: trackingId(),
      userId: req.user._id,
      name: req.user.name,
      email: req.user.email,
      title,
      description,
      ...ai,
      status: "Registered",
      updates: [{ status: "Registered", note: "Complaint registered and analyzed.", date: new Date() }]
    };

    if (isDbConnected()) {
      const complaint = await Complaint.create(payload);
      return res.status(201).json(complaint);
    }

    const complaint = { _id: `complaint-${Date.now()}`, ...payload, createdAt: new Date() };
    memoryComplaints.unshift(complaint);
    res.status(201).json(complaint);
  } catch (error) {
    next(error);
  }
}

export async function getComplaints(req, res, next) {
  try {
    const filter = req.user.role === "admin" ? {} : { email: req.user.email };
    const complaints = isDbConnected()
      ? await Complaint.find(filter).sort({ createdAt: -1 }).lean()
      : memoryComplaints.filter((item) => req.user.role === "admin" || item.email === req.user.email);

    res.json(complaints);
  } catch (error) {
    next(error);
  }
}

export async function trackComplaint(req, res, next) {
  try {
    const { trackingId } = req.params;
    const complaint = isDbConnected()
      ? await Complaint.findOne({ trackingId }).lean()
      : memoryComplaints.find((item) => item.trackingId === trackingId);

    if (!complaint) return res.status(404).json({ message: "Complaint not found." });
    res.json(complaint);
  } catch (error) {
    next(error);
  }
}

export async function updateComplaintStatus(req, res, next) {
  try {
    const { status, note = "" } = req.body;
    const allowed = ["Registered", "In Review", "Assigned", "Resolved", "Closed"];
    if (!allowed.includes(status)) return res.status(400).json({ message: "Invalid status." });

    const update = { status, note: note || `Status changed to ${status}.`, date: new Date() };
    let complaint;

    if (isDbConnected()) {
      complaint = await Complaint.findOneAndUpdate(
        { trackingId: req.params.trackingId },
        { $set: { status }, $push: { updates: update } },
        { new: true }
      );
    } else {
      complaint = memoryComplaints.find((item) => item.trackingId === req.params.trackingId);
      if (complaint) {
        complaint.status = status;
        complaint.updates.push(update);
      }
    }

    if (!complaint) return res.status(404).json({ message: "Complaint not found." });
    res.json(complaint);
  } catch (error) {
    next(error);
  }
}
