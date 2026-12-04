import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { User, DiscountRule, EligibilityLog, DiscountUsage } from "./models.js";
import { protect, allowRoles } from "./middleware.js";
import { evaluateDiscount } from "./ruleEngine.js";

const router = Router();
const signToken = (user) =>
  jwt.sign({ userId: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: "24h" });

router.post("/auth/register", async (req, res, next) => {
  try {
    const { name, email, password, role, category } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ message: "Name, email, and password are required" });
    }
    const exists = await User.findOne({ email: email.toLowerCase() });
    if (exists) return res.status(409).json({ message: "Email already exists" });

    const user = await User.create({
      name,
      email: email.toLowerCase(),
      passwordHash: await bcrypt.hash(password, 10),
      role: role === "ADMIN" ? "ADMIN" : "CUSTOMER",
      category: ["REGULAR", "VIP", "STUDENT"].includes(category) ? category : "REGULAR",
    });

    res.status(201).json({
      token: signToken(user),
      user: { id: user._id, name: user.name, email: user.email, role: user.role, category: user.category },
    });
  } catch (err) {
    next(err);
  }
});

router.post("/auth/login", async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email: email?.toLowerCase() });
    if (!user || !(await bcrypt.compare(password || "", user.passwordHash))) {
      return res.status(401).json({ message: "Invalid credentials" });
    }
    res.json({
      token: signToken(user),
      user: { id: user._id, name: user.name, email: user.email, role: user.role, category: user.category },
    });
  } catch (err) {
    next(err);
  }
});

router.get("/discounts", protect, async (req, res, next) => {
  try {
    const rules = await DiscountRule.find({ isActive: true }).sort({ createdAt: -1 });
    const orderAmount = req.query.orderAmount ? Number(req.query.orderAmount) : null;
    const list = await Promise.all(
      rules.map(async (r) => {
        const usedCount = await DiscountUsage.countDocuments({ ruleId: r._id });
        const evaluation =
          orderAmount !== null ? await evaluateDiscount(r, req.user, orderAmount) : null;
        return { ...r.toObject(), usedCount, evaluation };
      })
    );
    res.json({ discounts: list });
  } catch (err) {
    next(err);
  }
});

router.post("/discounts/check", protect, async (req, res, next) => {
  try {
    const { ruleId, orderAmount } = req.body;
    const rule = await DiscountRule.findById(ruleId);
    if (!rule) return res.status(404).json({ message: "Rule not found" });

    const result = await evaluateDiscount(rule, req.user, orderAmount);
    await EligibilityLog.create({
      userId: req.user._id,
      ruleId: rule._id,
      orderAmount: result.orderAmount,
      eligible: result.eligible,
      reasons: result.reasons,
    });
    res.json(result);
  } catch (err) {
    next(err);
  }
});

router.post("/discounts/apply", protect, allowRoles("CUSTOMER"), async (req, res, next) => {
  try {
    const { ruleId, orderAmount } = req.body;
    const rule = await DiscountRule.findById(ruleId);
    if (!rule) return res.status(404).json({ message: "Rule not found" });

    const result = await evaluateDiscount(rule, req.user, orderAmount);
    await EligibilityLog.create({
      userId: req.user._id,
      ruleId: rule._id,
      orderAmount: result.orderAmount,
      eligible: result.eligible,
      reasons: result.reasons,
    });

    if (!result.eligible) {
      return res.status(400).json({ message: "Not eligible", reasons: result.reasons });
    }

    const updated = await DiscountRule.findOneAndUpdate(
      { _id: rule._id, isActive: true, currentTotalUsage: { $lt: rule.maxTotalUsage } },
      { $inc: { currentTotalUsage: 1 } },
      { new: true }
    );
    if (!updated) return res.status(409).json({ message: "Usage limit reached" });

    const usage = await DiscountUsage.create({
      userId: req.user._id,
      ruleId: rule._id,
      code: rule.code,
      orderAmount: result.orderAmount,
      discountAmount: result.discountAmount,
      finalAmount: result.finalAmount,
    });
    res.status(201).json({ usage });
  } catch (err) {
    next(err);
  }
});

router.get("/discounts/history", protect, allowRoles("CUSTOMER"), async (req, res, next) => {
  try {
    const history = await DiscountUsage.find({ userId: req.user._id }).sort({ createdAt: -1 });
    res.json({ history });
  } catch (err) {
    next(err);
  }
});

router.post("/admin/rules", protect, allowRoles("ADMIN"), async (req, res, next) => {
  try {
    const rule = await DiscountRule.create({
      code: req.body.code?.toUpperCase().trim(),
      title: req.body.title?.trim(),
      discountType: req.body.discountType,
      discountValue: Number(req.body.discountValue),
      minOrderValue: Number(req.body.minOrderValue || 0),
      allowedCategories: req.body.allowedCategories?.length
        ? req.body.allowedCategories
        : ["REGULAR", "VIP", "STUDENT"],
      maxTotalUsage: Number(req.body.maxTotalUsage),
      isActive: true,
    });
    res.status(201).json({ rule });
  } catch (err) {
    next(err);
  }
});

router.get("/admin/rules", protect, allowRoles("ADMIN"), async (req, res, next) => {
  try {
    const rules = await DiscountRule.find().sort({ createdAt: -1 });
    res.json({ rules });
  } catch (err) {
    next(err);
  }
});

router.get("/admin/report", protect, allowRoles("ADMIN"), async (req, res, next) => {
  try {
    const usages = await DiscountUsage.find()
      .populate("userId", "email category")
      .sort({ createdAt: -1 });
    const totalDiscount = usages.reduce((s, u) => s + u.discountAmount, 0);
    const totalEvaluations = await EligibilityLog.countDocuments();
    res.json({ totalApplications: usages.length, totalDiscount, totalEvaluations, usages });
  } catch (err) {
    next(err);
  }
});

export default router;
