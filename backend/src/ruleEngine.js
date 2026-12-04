import { DiscountUsage } from "./models.js";

// All rules must pass; partial matches are rejected.
export async function evaluateDiscount(rule, user, rawAmount) {
  const orderAmount = Number(rawAmount);
  const reasons = [];

  if (!rule.isActive) reasons.push("Rule is inactive");
  if (Number.isNaN(orderAmount) || orderAmount <= 0) {
    reasons.push("Order amount must be positive");
  } else if (orderAmount < rule.minOrderValue) {
    reasons.push(`Order amount must be at least ${rule.minOrderValue}`);
  }
  if (!rule.allowedCategories.includes(user.category)) {
    reasons.push(`Category ${user.category} not allowed`);
  }

  const usedCount = await DiscountUsage.countDocuments({ ruleId: rule._id });
  if (usedCount >= rule.maxTotalUsage) {
    reasons.push("Usage limit reached");
  }

  const eligible = reasons.length === 0;
  let discountAmount = 0;
  let finalAmount = orderAmount > 0 ? orderAmount : 0;

  if (eligible) {
    discountAmount =
      rule.discountType === "PERCENTAGE"
        ? Number(((orderAmount * rule.discountValue) / 100).toFixed(2))
        : Number(Math.min(orderAmount, rule.discountValue).toFixed(2));
    finalAmount = Number(Math.max(0, orderAmount - discountAmount).toFixed(2));
  }

  return { eligible, reasons, orderAmount, discountAmount, finalAmount, usedCount };
}
