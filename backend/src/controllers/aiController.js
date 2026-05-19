import { classifyComplaint } from "../utils/classifyComplaint.js";

function buildPrompt(complaint) {
  return `
You are an AI assistant for a smart public complaint management system.

Complaint title: ${complaint.title}
Complaint description: ${complaint.description}

Return a compact JSON object with:
- category
- priority: Low, Medium, High, or Critical
- department
- response: a citizen-friendly automated response

Keep the answer practical and concise.
`;
}

export async function classifyWithAi(req, res, next) {
  try {
    const { title, description } = req.body;

    if (!title || !description) {
      return res.status(400).json({ message: "Title and description are required." });
    }

    const fallback = classifyComplaint({ title, description });

    if (!process.env.OPENROUTER_API_KEY) {
      return res.json({
        source: "rule-fallback",
        message: "OPENROUTER_API_KEY is not configured. Showing rule-based classification.",
        result: fallback
      });
    }

    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
        "Content-Type": "application/json",
        "HTTP-Referer": process.env.FRONTEND_URL || "http://localhost:5173",
        "X-Title": "Candidate Shortlisting System"
      },
      body: JSON.stringify({
        model: process.env.OPENROUTER_MODEL || "openai/gpt-5.2",
        messages: [
          {
            role: "user",
            content: buildPrompt({ title, description })
          }
        ]
      })
    });

    if (!response.ok) {
      const details = await response.text();
      return res.json({
        source: "openrouter-fallback",
        message: "OpenRouter request failed. Showing rule-based classification instead.",
        details,
        result: fallback
      });
    }

    const data = await response.json();
    const recommendation = data.choices?.[0]?.message?.content || "";

    res.json({
      source: "openrouter",
      recommendation,
      result: fallback
    });
  } catch (error) {
    next(error);
  }
}
