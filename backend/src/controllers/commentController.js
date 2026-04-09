import { z } from "zod";
import { ApiError } from "../utils/apiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { getModels } from "../models/index.js";

const createSchema = z.object({
  body: z.string().min(1).max(5000),
});

export const addComment = asyncHandler(async (req, res) => {
  const { Bug, Comment, User } = getModels();
  const parsed = createSchema.safeParse(req.body);
  if (!parsed.success) throw new ApiError(400, "Invalid input", parsed.error.flatten());

  const bug = await Bug.findByPk(req.params.bugId);
  if (!bug) throw new ApiError(404, "Bug not found");

  const comment = await Comment.create({
    bugId: bug.id,
    authorId: req.user.id,
    body: parsed.data.body,
  });

  const populated = await Comment.findByPk(comment.id, {
    include: [{ model: User, as: "author", attributes: ["id", "name", "email", "avatarColor"], required: true }],
  });
  res.status(201).json({ comment: populated.toJSON() });
});

