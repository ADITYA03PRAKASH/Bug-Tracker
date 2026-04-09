import { z } from "zod";
import { ApiError } from "../utils/apiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { getModels } from "../models/index.js";
import { Op } from "sequelize";

const Priority = ["low", "medium", "high", "critical"];
const Status = ["open", "in_progress", "resolved"];

const createSchema = z.object({
  title: z.string().min(2).max(140),
  description: z.string().max(20000).optional().default(""),
  priority: z.enum(Priority).optional(),
  status: z.enum(Status).optional(),
  assignee: z.string().nullable().optional(),
});

const updateSchema = z.object({
  title: z.string().min(2).max(140).optional(),
  description: z.string().max(20000).optional(),
  priority: z.enum(Priority).optional(),
  status: z.enum(Status).optional(),
  assignee: z.string().nullable().optional(),
  rank: z.number().optional(),
});

export const listBugs = asyncHandler(async (req, res) => {
  const { Bug, User } = getModels();
  const q = (req.query.q || "").toString().trim();
  const status = (req.query.status || "").toString().trim();
  const priority = (req.query.priority || "").toString().trim();
  const assignee = (req.query.assignee || "").toString().trim();

  const where = {};
  if (status) where.status = status;
  if (priority) where.priority = priority;
  if (assignee) where.assigneeId = assignee === "unassigned" ? null : Number(assignee);
  if (q) {
    where[Op.or] = [
      { title: { [Op.like]: `%${q}%` } },
      { description: { [Op.like]: `%${q}%` } },
    ];
  }

  const bugs = await Bug.findAll({
    where,
    order: [
      ["status", "ASC"],
      ["rank", "ASC"],
      ["updatedAt", "DESC"],
    ],
    include: [
      { model: User, as: "assignee", attributes: ["id", "name", "email", "avatarColor"], required: false },
      { model: User, as: "reporter", attributes: ["id", "name", "email", "avatarColor"], required: true },
    ],
  });

  res.json({ bugs: bugs.map((b) => b.toJSON()) });
});

export const getBug = asyncHandler(async (req, res) => {
  const { Bug, Comment, User } = getModels();
  const bug = await Bug.findByPk(req.params.id, {
    include: [
      { model: User, as: "assignee", attributes: ["id", "name", "email", "avatarColor"], required: false },
      { model: User, as: "reporter", attributes: ["id", "name", "email", "avatarColor"], required: true },
    ],
  });

  if (!bug) throw new ApiError(404, "Bug not found");

  const comments = await Comment.findAll({
    where: { bugId: bug.id },
    order: [["createdAt", "ASC"]],
    include: [{ model: User, as: "author", attributes: ["id", "name", "email", "avatarColor"], required: true }],
  });

  res.json({
    bug: bug.toJSON(),
    comments: comments.map((c) => c.toJSON()),
  });
});

export const createBug = asyncHandler(async (req, res) => {
  const { Bug, User } = getModels();
  const parsed = createSchema.safeParse(req.body);
  if (!parsed.success) throw new ApiError(400, "Invalid input", parsed.error.flatten());

  const { title, description, priority = "medium", status = "open", assignee = null } = parsed.data;

  const countInStatus = await Bug.count({ where: { status } });
  const bug = await Bug.create({
    title,
    description,
    priority,
    status,
    assigneeId: assignee ? Number(assignee) : null,
    reporterId: req.user.id,
    rank: countInStatus,
  });

  const populated = await Bug.findByPk(bug.id, {
    include: [
      { model: User, as: "assignee", attributes: ["id", "name", "email", "avatarColor"], required: false },
      { model: User, as: "reporter", attributes: ["id", "name", "email", "avatarColor"], required: true },
    ],
  });

  res.status(201).json({ bug: populated.toJSON() });
});

export const updateBug = asyncHandler(async (req, res) => {
  const { Bug, User } = getModels();
  const parsed = updateSchema.safeParse(req.body);
  if (!parsed.success) throw new ApiError(400, "Invalid input", parsed.error.flatten());

  const bug = await Bug.findByPk(req.params.id);
  if (!bug) throw new ApiError(404, "Bug not found");

  const next = { ...parsed.data };
  if (Object.prototype.hasOwnProperty.call(next, "assignee")) {
    next.assigneeId = next.assignee ? Number(next.assignee) : null;
    delete next.assignee;
  }
  await bug.update(next);

  const populated = await Bug.findByPk(bug.id, {
    include: [
      { model: User, as: "assignee", attributes: ["id", "name", "email", "avatarColor"], required: false },
      { model: User, as: "reporter", attributes: ["id", "name", "email", "avatarColor"], required: true },
    ],
  });

  res.json({ bug: populated.toJSON() });
});

export const deleteBug = asyncHandler(async (req, res) => {
  const { Bug, Comment } = getModels();
  const bug = await Bug.findByPk(req.params.id);
  if (!bug) throw new ApiError(404, "Bug not found");

  await Comment.destroy({ where: { bugId: bug.id } });
  await bug.destroy();

  res.status(204).send();
});

