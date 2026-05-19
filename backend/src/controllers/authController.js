import { isDbConnected } from "../config/db.js";
import { memoryUsers } from "../data/memoryStore.js";
import User from "../models/User.js";
import { createToken, hashPassword, verifyPassword } from "../utils/auth.js";

function publicUser(user) {
  return {
    _id: user._id,
    name: user.name,
    email: user.email,
    role: user.role
  };
}

export async function register(req, res, next) {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password || password.length < 6) {
      return res.status(400).json({ message: "Name, email, and a 6+ character password are required." });
    }

    const normalizedEmail = email.toLowerCase().trim();
    const passwordHash = hashPassword(password);
    let user;

    if (isDbConnected()) {
      const existing = await User.findOne({ email: normalizedEmail });
      if (existing) return res.status(409).json({ message: "Email already registered." });
      user = await User.create({ name, email: normalizedEmail, passwordHash });
    } else {
      if (memoryUsers.some((item) => item.email === normalizedEmail)) {
        return res.status(409).json({ message: "Email already registered." });
      }
      user = { _id: `user-${Date.now()}`, name, email: normalizedEmail, passwordHash, role: "user" };
      memoryUsers.push(user);
    }

    const token = createToken(publicUser(user));
    res.status(201).json({ user: publicUser(user), token });
  } catch (error) {
    next(error);
  }
}

export async function login(req, res, next) {
  try {
    const { email, password } = req.body;
    const normalizedEmail = String(email || "").toLowerCase().trim();
    const user = isDbConnected()
      ? await User.findOne({ email: normalizedEmail }).lean()
      : memoryUsers.find((item) => item.email === normalizedEmail);

    if (!user || !verifyPassword(password || "", user.passwordHash)) {
      return res.status(401).json({ message: "Invalid email or password." });
    }

    const token = createToken(publicUser(user));
    res.json({ user: publicUser(user), token });
  } catch (error) {
    next(error);
  }
}
