import express from "express";
import { addComment } from "../controllers/commentController.js";
import { requireAuth } from "../middleware/auth.js";

export const commentRoutes = express.Router();

commentRoutes.post("/bugs/:bugId/comments", requireAuth, addComment);

