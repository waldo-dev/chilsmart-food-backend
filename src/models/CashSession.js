import { DataTypes } from "sequelize";
import sequelize from "../config/database.js";

const CashSession = sequelize.define(
  "CashSession",
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    user_id: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: "users",
        key: "id",
      },
    },
    opened_at: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
    },
    closed_at: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    opening_amount: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      defaultValue: 0,
    },
    closing_amount: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: true,
    },
    expected_amount: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: true,
    },
    difference: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: true,
    },
    status: {
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: "open",
      validate: {
        isIn: [["open", "closed"]],
      },
    },
  },
  {
    tableName: "cash_sessions",
    timestamps: false,
  }
);

export default CashSession;

