import {
  boolean,
  index,
  integer,
  pgTable,
  serial,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";

const ts = (name: string) => timestamp(name, { withTimezone: true });

export const users = pgTable("users", {
  id: uuid("id").primaryKey().defaultRandom(),
  email: text("email").notNull().unique(),
  name: text("name").notNull(),
  passwordHash: text("password_hash"),
  facebookId: text("facebook_id").unique(),
  role: text("role").notNull().default("customer"), // customer | admin
  createdAt: ts("created_at").notNull().defaultNow(),
});

export const sessions = pgTable("sessions", {
  tokenHash: text("token_hash").primaryKey(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  expiresAt: ts("expires_at").notNull(),
  createdAt: ts("created_at").notNull().defaultNow(),
});

export const passwordResets = pgTable("password_resets", {
  tokenHash: text("token_hash").primaryKey(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  expiresAt: ts("expires_at").notNull(),
  usedAt: ts("used_at"),
});

/** Amounts are stored in centimes (1 DZD = 100) to avoid float errors. */
export const orders = pgTable("orders", {
  id: uuid("id").primaryKey().defaultRandom(),
  ref: text("ref").notNull().unique(),
  userId: uuid("user_id").references(() => users.id, { onDelete: "set null" }),
  customerName: text("customer_name").notNull(),
  phone: text("phone").notNull(),
  wilayaCode: text("wilaya_code").notNull(),
  wilayaName: text("wilaya_name").notNull(),
  commune: text("commune").notNull(),
  address: text("address").notNull(),
  notes: text("notes"),
  // pending_payment | paid | payment_failed | cancelled
  status: text("status").notNull().default("pending_payment"),
  paymentMethod: text("payment_method"),
  itemsSubtotal: integer("items_subtotal").notNull(),
  discountTotal: integer("discount_total").notNull(),
  itemsTotal: integer("items_total").notNull(),
  deliveryFee: integer("delivery_fee"),
  deliveryNote: text("delivery_note"),
  locale: text("locale").notNull().default("ar"),
  createdAt: ts("created_at").notNull().defaultNow(),
  updatedAt: ts("updated_at").notNull().defaultNow(),
});

export const orderItems = pgTable("order_items", {
  id: serial("id").primaryKey(),
  orderId: uuid("order_id")
    .notNull()
    .references(() => orders.id, { onDelete: "cascade" }),
  productId: text("product_id").notNull(),
  productName: text("product_name").notNull(),
  qty: integer("qty").notNull(),
  basePrice: integer("base_price").notNull(),
  discountBps: integer("discount_bps").notNull(),
  discountPerUnit: integer("discount_per_unit").notNull(),
  unitFinal: integer("unit_final").notNull(),
  lineTotal: integer("line_total").notNull(),
  /** Internal snapshot: declared gross profit per unit before discount. */
  grossProfitPerUnit: integer("gross_profit_per_unit").notNull(),
  capReason: text("cap_reason"),
});

export const inquiries = pgTable("inquiries", {
  id: serial("id").primaryKey(),
  kind: text("kind").notNull().default("contact"), // contact | quote
  name: text("name").notNull(),
  phone: text("phone").notNull(),
  email: text("email"),
  message: text("message").notNull(),
  quantity: integer("quantity"),
  locale: text("locale").notNull().default("ar"),
  handled: boolean("handled").notNull().default(false),
  createdAt: ts("created_at").notNull().defaultNow(),
});

export const reviews = pgTable("reviews", {
  id: serial("id").primaryKey(),
  userId: uuid("user_id").references(() => users.id, { onDelete: "set null" }),
  authorName: text("author_name").notNull(),
  country: text("country"), // only what the customer typed themselves
  dialect: text("dialect"), // only what the customer typed themselves
  rating: integer("rating").notNull(),
  comment: text("comment").notNull(),
  consent: boolean("consent").notNull().default(false),
  status: text("status").notNull().default("pending"), // pending | approved | rejected
  createdAt: ts("created_at").notNull().defaultNow(),
});

export const qualityRecords = pgTable("quality_records", {
  id: serial("id").primaryKey(),
  labName: text("lab_name").notNull(),
  analysisType: text("analysis_type").notNull(),
  analysisDate: text("analysis_date").notNull(),
  documentNumber: text("document_number").notNull(),
  proofRef: text("proof_ref").notNull().default(""),
  logoPermission: text("logo_permission").notNull().default("none"), // none | pending | granted
  isPublic: boolean("is_public").notNull().default(false),
  internalNotes: text("internal_notes"),
  createdAt: ts("created_at").notNull().defaultNow(),
});

export const rateLimits = pgTable(
  "rate_limits",
  {
    id: serial("id").primaryKey(),
    key: text("key").notNull(),
    createdAt: ts("created_at").notNull().defaultNow(),
  },
  (t) => [index("rate_limits_key_idx").on(t.key, t.createdAt)],
);
