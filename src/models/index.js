import sequelize from "../config/database.js";
import User from "./User.js";
import AuditLog from "./AuditLog.js";
import Customer from "./Customer.js";
import Category from "./Category.js";
import Product from "./Product.js";
import ProductModifier from "./ProductModifier.js";
import ProductEventPrice from "./ProductEventPrice.js";
import Combo from "./Combo.js";
import ComboItem from "./ComboItem.js";
import Event from "./Event.js";
import CashSession from "./CashSession.js";
import Sale from "./Sale.js";
import SaleItem from "./SaleItem.js";
import Payment from "./Payment.js";
import KitchenTicket from "./KitchenTicket.js";
import Role from "./Role.js";

// Definir relaciones

// Products - Categories
Product.belongsTo(Category, { foreignKey: "category_id", as: "category" });
Category.hasMany(Product, { foreignKey: "category_id", as: "products" });

// ProductModifiers - Products
ProductModifier.belongsTo(Product, { foreignKey: "product_id", as: "product" });
Product.hasMany(ProductModifier, { foreignKey: "product_id", as: "modifiers" });

// ProductEventPrices - Products & Events
ProductEventPrice.belongsTo(Product, { foreignKey: "product_id", as: "product" });
ProductEventPrice.belongsTo(Event, { foreignKey: "event_id", as: "event" });
Product.hasMany(ProductEventPrice, { foreignKey: "product_id", as: "eventPrices" });
Event.hasMany(ProductEventPrice, { foreignKey: "event_id", as: "productPrices" });

// ComboItems - Combos & Products
ComboItem.belongsTo(Combo, { foreignKey: "combo_id", as: "combo" });
ComboItem.belongsTo(Product, { foreignKey: "product_id", as: "product" });
Combo.hasMany(ComboItem, { foreignKey: "combo_id", as: "items" });
Product.hasMany(ComboItem, { foreignKey: "product_id", as: "comboItems" });

// Sales - Events, Customers, Users, CashSessions
Sale.belongsTo(Event, { foreignKey: "event_id", as: "event" });
Sale.belongsTo(Customer, { foreignKey: "customer_id", as: "customer" });
Sale.belongsTo(User, { foreignKey: "user_id", as: "user" });
Sale.belongsTo(CashSession, { foreignKey: "cash_session_id", as: "cashSession" });
Event.hasMany(Sale, { foreignKey: "event_id", as: "sales" });
Customer.hasMany(Sale, { foreignKey: "customer_id", as: "sales" });
User.hasMany(Sale, { foreignKey: "user_id", as: "sales" });
CashSession.hasMany(Sale, { foreignKey: "cash_session_id", as: "sales" });

// SaleItems - Sales, Products, Combos
SaleItem.belongsTo(Sale, { foreignKey: "sale_id", as: "sale" });
SaleItem.belongsTo(Product, { foreignKey: "product_id", as: "product" });
SaleItem.belongsTo(Combo, { foreignKey: "combo_id", as: "combo" });
Sale.hasMany(SaleItem, { foreignKey: "sale_id", as: "items" });
Product.hasMany(SaleItem, { foreignKey: "product_id", as: "saleItems" });
Combo.hasMany(SaleItem, { foreignKey: "combo_id", as: "saleItems" });

// Payments - Sales
Payment.belongsTo(Sale, { foreignKey: "sale_id", as: "sale" });
Sale.hasMany(Payment, { foreignKey: "sale_id", as: "payments" });

// CashSessions - Users
CashSession.belongsTo(User, { foreignKey: "user_id", as: "user" });
User.hasMany(CashSession, { foreignKey: "user_id", as: "cashSessions" });

// KitchenTickets - Sales
KitchenTicket.belongsTo(Sale, { foreignKey: "sale_id", as: "sale" });
Sale.hasMany(KitchenTicket, { foreignKey: "sale_id", as: "kitchenTickets" });

// AuditLogs - Users
AuditLog.belongsTo(User, { foreignKey: "user_id", as: "user" });
User.hasMany(AuditLog, { foreignKey: "user_id", as: "auditLogs" });

export {
  sequelize,
  User,
  AuditLog,
  Customer,
  Category,
  Product,
  ProductModifier,
  ProductEventPrice,
  Combo,
  ComboItem,
  Event,
  CashSession,
  Sale,
  SaleItem,
  Payment,
  KitchenTicket,
  Role,
};

