import { DataTypes } from "sequelize";
import sequelize from "../config/database.js";

const ComboItem = sequelize.define(
  "ComboItem",
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    combo_id: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: "combos",
        key: "id",
      },
    },
    product_id: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: "products",
        key: "id",
      },
    },
    quantity: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 1,
    },
  },
  {
    tableName: "combo_items",
    timestamps: false,
  }
);

export default ComboItem;

