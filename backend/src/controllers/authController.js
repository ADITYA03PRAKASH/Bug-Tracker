import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { z } from "zod";
import { env } from "../config/env.js";
import { ApiError } from "../utils/apiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { getModels } from "../models/index.js";

const registerSchema = z.object({
  name: z.string().min(2).max(60),
  email: z.string().email().max(254),
  password: z.string().min(8).max(200),
});

const loginSchema = z.object({
  email: z.string().email().max(254),
  password: z.string().min(1).max(200),
});

function signToken(userId) {
  return jwt.sign({ sub: userId }, env.JWT_SECRET, { expiresIn: env.JWT_EXPIRES_IN });
}

export const register = asyncHandler(async (req, res) => {
  const { User } = getModels();
  const parsed = registerSchema.safeParse(req.body);
  if (!parsed.success) throw new ApiError(400, "Invalid input", parsed.error.flatten());

  const { name, email, password } = parsed.data;

  const existing = await User.findOne({ where: { email }, attributes: ["id"] });
  if (existing) throw new ApiError(409, "Email already in use");

  const passwordHash = await bcrypt.hash(password, 12);
  const avatarColor = ["#7c3aed", "#06b6d4", "#22c55e", "#f97316", "#e11d48"][Math.floor(Math.random() * 5)];
  const user = await User.create({ name, email, passwordHash, avatarColor });

  const token = signToken(String(user.id));
  res.status(201).json({
    token,
    user: { id: user.id, name: user.name, email: user.email, avatarColor: user.avatarColor },
  });
});

export const login = asyncHandler(async (req, res) => {
  const { User } = getModels();
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) throw new ApiError(400, "Invalid input", parsed.error.flatten());

  const { email, password } = parsed.data;

  const user = await User.scope("withPassword").findOne({
    where: { email },
    attributes: ["id", "name", "email", "avatarColor", "passwordHash"],
  });
  if (!user) throw new ApiError(401, "Invalid email or password");

  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) throw new ApiError(401, "Invalid email or password");

  const token = signToken(String(user.id));
  res.json({
    token,
    user: { id: user.id, name: user.name, email: user.email, avatarColor: user.avatarColor },
  });
});

export const me = asyncHandler(async (req, res) => {
  res.json({ user: { id: req.user.id, name: req.user.name, email: req.user.email, avatarColor: req.user.avatarColor } });
});

