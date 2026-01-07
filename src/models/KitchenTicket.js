import { DataTypes } from "sequelize";
import sequelize from "../config/database.js";

const KitchenTicket = sequelize.define(
  "KitchenTicket",
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    sale_id: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: "sales",
        key: "id",
      },
    },
    number: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    created_at: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
    },
  },
  {
    tableName: "kitchen_tickets",
    timestamps: false,
  }
);

export default KitchenTicket;

