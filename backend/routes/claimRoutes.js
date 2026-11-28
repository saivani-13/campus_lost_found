import express from "express";
import Claim from "../models/Claim.js";
import Item from "../models/Item.js";
import { protect, adminOnly } from "../middleware/auth.js";

const router = express.Router();

router.post("/", protect, async (req, res) => {
  try {
    const { itemId, message } = req.body;
    if (!itemId || !message?.trim()) return res.status(400).json({ message: "Item and claim explanation are required." });
    const item = await Item.findById(itemId);
    if (!item || item.status !== "active") return res.status(404).json({ message: "This item is unavailable." });
    if (String(item.reportedBy) === String(req.user._id)) return res.status(400).json({ message: "You cannot claim your own report." });
    const claim = await Claim.create({ item: itemId, claimant: req.user._id, message });
    res.status(201).json({ message: "Claim submitted.", claim });
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ message: "You have already claimed this item." });
    res.status(400).json({ message: "Claim submission failed.", error: error.message });
  }
});

router.get("/mine", protect, async (req, res) => {
  const claims = await Claim.find({ claimant: req.user._id }).populate("item").sort({ createdAt: -1 });
  res.json(claims);
});

router.get("/received", protect, async (req, res) => {
  const ownedItems = await Item.find({ reportedBy: req.user._id }).select("_id");
  const claims = await Claim.find({ item: { $in: ownedItems.map(i => i._id) } })
    .populate("item").populate("claimant", "name email").sort({ createdAt: -1 });
  res.json(claims);
});

router.patch("/:id/status", protect, async (req, res) => {
  try {
    const { status } = req.body;
    if (!["approved", "rejected"].includes(status)) return res.status(400).json({ message: "Invalid claim status." });
    const claim = await Claim.findById(req.params.id).populate("item");
    if (!claim) return res.status(404).json({ message: "Claim not found." });
    const isOwner = String(claim.item.reportedBy) === String(req.user._id);
    if (!isOwner && req.user.role !== "admin") return res.status(403).json({ message: "Not allowed to review this claim." });
    claim.status = status;
    await claim.save();
    if (status === "approved") {
      claim.item.status = "claimed";
      await claim.item.save();
      await Claim.updateMany({ item: claim.item._id, _id: { $ne: claim._id }, status: "pending" }, { status: "rejected" });
    }
    res.json({ message: `Claim ${status}.`, claim });
  } catch (error) {
    res.status(400).json({ message: "Could not update claim.", error: error.message });
  }
});

router.get("/admin/all", protect, adminOnly, async (_req, res) => {
  const claims = await Claim.find().populate("item").populate("claimant", "name email").sort({ createdAt: -1 });
  res.json(claims);
});

export default router;
