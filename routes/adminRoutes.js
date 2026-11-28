import express from "express";
import User from "../models/User.js";
import Item from "../models/Item.js";
import Claim from "../models/Claim.js";
import { protect, adminOnly } from "../middleware/auth.js";

const router = express.Router();

router.get("/stats", protect, adminOnly, async (_req, res) => {
  const [users, items, lost, found, claims, pending, recovered] = await Promise.all([
    User.countDocuments(), Item.countDocuments(), Item.countDocuments({ type: "lost" }),
    Item.countDocuments({ type: "found" }), Claim.countDocuments(),
    Claim.countDocuments({ status: "pending" }), Item.countDocuments({ status: "returned" })
  ]);
  res.json({ users, items, lost, found, claims, pending, recovered });
});

router.get("/users", protect, adminOnly, async (_req, res) => {
  const users = await User.find().select("-password").sort({ createdAt: -1 });
  res.json(users);
});

export default router;
