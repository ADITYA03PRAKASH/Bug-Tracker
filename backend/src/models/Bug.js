import { DataTypes } from "sequelize";
import { getSequelize } from "../config/db.js";

export function initBugModel() {
  const sequelize = getSequelize();
  const Bug = sequelize.define(
    "Bug",
    {
      id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
      title: { type: DataTypes.STRING(140), allowNull: false },
      description: { type: DataTypes.TEXT("long"), allowNull: false, defaultValue: "" },
      status: { type: DataTypes.ENUM("open", "in_progress", "resolved"), allowNull: false, defaultValue: "open" },
      priority: {
        type: DataTypes.ENUM("low", "medium", "high", "critical"),
        allowNull: false,
        defaultValue: "medium",
      },
      reporterId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, field: "reporter_id" },
      assigneeId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: true, field: "assignee_id" },
      rank: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    },
    {
      tableName: "bugs",
      indexes: [
        { fields: ["status", "rank"] },
        { fields: ["priority"] },
        { fields: ["assignee_id"] },
        { fields: ["reporter_id"] },
      ],
    }
  );
  return Bug;
}

