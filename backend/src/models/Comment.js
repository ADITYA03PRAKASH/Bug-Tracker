import { DataTypes } from "sequelize";
import { getSequelize } from "../config/db.js";

export function initCommentModel() {
  const sequelize = getSequelize();
  const Comment = sequelize.define(
    "Comment",
    {
      id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
      bugId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, field: "bug_id" },
      authorId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, field: "author_id" },
      body: { type: DataTypes.TEXT("long"), allowNull: false },
    },
    {
      tableName: "comments",
      indexes: [{ fields: ["bug_id"] }, { fields: ["author_id"] }],
    }
  );

  return Comment;
}

