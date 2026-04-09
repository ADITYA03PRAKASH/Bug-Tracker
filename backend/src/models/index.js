import { initUserModel } from "./User.js";
import { initBugModel } from "./Bug.js";
import { initCommentModel } from "./Comment.js";

let models;

export function initModels() {
  const User = initUserModel();
  const Bug = initBugModel();
  const Comment = initCommentModel();

  // Associations
  Bug.belongsTo(User, { as: "reporter", foreignKey: "reporterId" });
  Bug.belongsTo(User, { as: "assignee", foreignKey: "assigneeId" });

  Comment.belongsTo(User, { as: "author", foreignKey: "authorId" });
  Comment.belongsTo(Bug, { as: "bug", foreignKey: "bugId" });

  models = { User, Bug, Comment };
  return models;
}

export function getModels() {
  if (!models) throw new Error("Models not initialized");
  return models;
}

