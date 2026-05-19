export const memoryUsers = [];

export const memoryComplaints = [
  {
    _id: "demo-complaint-1",
    trackingId: "CMP-1001",
    userId: "demo-user",
    name: "Rahul Sharma",
    email: "rahul@gmail.com",
    title: "Street light not working",
    description: "The street light near the main gate has not worked for four days.",
    category: "Infrastructure",
    priority: "Medium",
    department: "Public Works Department",
    aiResponse: "The complaint should be handled by public works. A repair inspection should be scheduled.",
    status: "Registered",
    updates: [{ status: "Registered", note: "Complaint registered.", date: new Date() }],
    createdAt: new Date()
  }
];
