import { DataTypes } from "sequelize";
import { getSequelize } from "../config/db.js";

export function initUserModel() {
  const sequelize = getSequelize();
  const User = sequelize.define(
    "User",
    {
      id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
      name: { type: DataTypes.STRING(60), allowNull: false },
      email: { type: DataTypes.STRING(254), allowNull: false, unique: true },
      passwordHash: { type: DataTypes.STRING(255), allowNull: false },
      avatarColor: { type: DataTypes.STRING(16), allowNull: false, defaultValue: "#7c3aed" },
    },
    {
      tableName: "users",
      defaultScope: { attributes: { exclude: ["passwordHash"] } },
      scopes: { withPassword: { attributes: {} } },
      indexes: [{ unique: true, fields: ["email"] }],
    }
  );

  return User;
}

