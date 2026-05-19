import mongoose from "mongoose";

const ComplaintSchema = new mongoose.Schema({
  trackingId: {
    type: String,
    required: true,
    unique: true
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User"
  },
  name: {
    type: String,
    required: true,
    trim: true
  },
  email: {
    type: String,
    required: true,
    trim: true,
    lowercase: true
  },
  title: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    required: true
  },
  category: {
    type: String,
    default: "General"
  },
  priority: {
    type: String,
    enum: ["Low", "Medium", "High", "Critical"],
    default: "Medium"
  },
  department: {
    type: String,
    default: "General Administration"
  },
  aiResponse: {
    type: String,
    default: ""
  },
  status: {
    type: String,
    enum: ["Registered", "In Review", "Assigned", "Resolved", "Closed"],
    default: "Registered"
  },
  updates: [
    {
      status: String,
      note: String,
      date: {
        type: Date,
        default: Date.now
      }
    }
  ],
  createdAt: {
    type: Date,
    default: Date.now
  }
});

export default mongoose.model("Complaint", ComplaintSchema);
