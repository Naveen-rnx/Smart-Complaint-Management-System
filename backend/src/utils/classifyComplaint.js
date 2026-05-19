const rules = [
  {
    keywords: ["water", "pipeline", "drain", "sewage", "leak"],
    category: "Water and Sanitation",
    department: "Water Supply Department"
  },
  {
    keywords: ["road", "pothole", "street light", "light", "traffic", "bridge"],
    category: "Infrastructure",
    department: "Public Works Department"
  },
  {
    keywords: ["garbage", "waste", "clean", "dump", "trash"],
    category: "Sanitation",
    department: "Municipal Sanitation Department"
  },
  {
    keywords: ["police", "theft", "crime", "harassment", "safety"],
    category: "Public Safety",
    department: "Police Department"
  },
  {
    keywords: ["electric", "power", "voltage", "transformer"],
    category: "Electricity",
    department: "Electricity Board"
  }
];

export function classifyComplaint({ title = "", description = "" }) {
  const text = `${title} ${description}`.toLowerCase();
  const matchedRule = rules.find((rule) => rule.keywords.some((keyword) => text.includes(keyword)));
  const urgentWords = ["danger", "fire", "accident", "emergency", "injury", "severe", "urgent"];
  const highWords = ["not working", "broken", "blocked", "overflow", "four days", "many days"];

  let priority = "Low";
  if (urgentWords.some((word) => text.includes(word))) priority = "Critical";
  else if (highWords.some((word) => text.includes(word))) priority = "High";
  else if (text.length > 120) priority = "Medium";

  const category = matchedRule?.category || "General";
  const department = matchedRule?.department || "General Administration";

  return {
    category,
    priority,
    department,
    aiResponse: `Your complaint has been categorized as ${category} with ${priority} priority and routed to ${department}.`
  };
}
