import express from "express";
import { createBug, deleteBug, getBug, listBugs, updateBug } from "../controllers/bugController.js";
import { requireAuth } from "../middleware/auth.js";

export const bugRoutes = express.Router();

bugRoutes.get("/", requireAuth, listBugs);
bugRoutes.post("/", requireAuth, createBug);
bugRoutes.get("/:id", requireAuth, getBug);
bugRoutes.patch("/:id", requireAuth, updateBug);
bugRoutes.delete("/:id", requireAuth, deleteBug);

