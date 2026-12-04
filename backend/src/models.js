import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true, lowercase: true },
    passwordHash: { type: String, required: true },
    role: { type: String, enum: ["CUSTOMER", "ADMIN"], default: "CUSTOMER" },
    category: { type: String, enum: ["REGULAR", "VIP", "STUDENT"], default: "REGULAR" },
  },
  { timestamps: true }
);

const ruleSchema = new mongoose.Schema(
  {
    code: { type: String, required: true, unique: true, uppercase: true },
    title: { type: String, required: true },
    discountType: { type: String, enum: ["PERCENTAGE", "FIXED"], required: true },
    discountValue: { type: Number, required: true, min: 0.01 },
    minOrderValue: { type: Number, required: true, default: 0 },
    allowedCategories: { type: [String], default: ["REGULAR", "VIP", "STUDENT"] },
    maxTotalUsage: { type: Number, required: true, min: 1 },
    currentTotalUsage: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

const eligibilityLogSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    ruleId: { type: mongoose.Schema.Types.ObjectId, ref: "DiscountRule", required: true },
    orderAmount: { type: Number, required: true },
    eligible: { type: Boolean, required: true },
    reasons: { type: [String], default: [] },
  },
  { timestamps: true }
);

const usageSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    ruleId: { type: mongoose.Schema.Types.ObjectId, ref: "DiscountRule", required: true },
    code: { type: String, required: true },
    orderAmount: { type: Number, required: true },
    discountAmount: { type: Number, required: true },
    finalAmount: { type: Number, required: true },
  },
  { timestamps: true }
);

export const User = mongoose.model("User", userSchema);
export const DiscountRule = mongoose.model("DiscountRule", ruleSchema);
export const EligibilityLog = mongoose.model("EligibilityLog", eligibilityLogSchema);
export const DiscountUsage = mongoose.model("DiscountUsage", usageSchema);
