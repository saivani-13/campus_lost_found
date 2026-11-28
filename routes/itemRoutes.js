import express from "express";
import multer from "multer";
import path from "path";
import fs from "fs";
import Item from "../models/Item.js";
import Claim from "../models/Claim.js";
import { protect, adminOnly } from "../middleware/auth.js";

const router = express.Router();
const uploadDir = path.resolve("uploads");
fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadDir),
  filename: (_req, file, cb) => {
    const safe = file.originalname.replace(/[^a-zA-Z0-9._-]/g, "_");
    cb(null, `${Date.now()}-${safe}`);
  }
});
const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (file.mimetype.startsWith("image/")) cb(null, true);
    else cb(new Error("Only image files are allowed."));
  }
});

router.get("/", async (req, res) => {
  try {
    const { search, category, location, type, sort = "newest" } = req.query;
    const filter = { status: "active" };
    if (category) filter.category = category;
    if (location) filter.location = { $regex: location, $options: "i" };
    if (type) filter.type = type;
    if (search) filter.$text = { $search: search };
    const sortOption = sort === "oldest" ? { date: 1 } : { date: -1 };
    const items = await Item.find(filter).populate("reportedBy", "name").sort(sortOption).limit(100);
    res.json(items);
  } catch (error) {
    res.status(500).json({ message: "Could not retrieve items.", error: error.message });
  }
});

router.get("/mine", protect, async (req, res) => {
  const items = await Item.find({ reportedBy: req.user._id }).sort({ createdAt: -1 });
  res.json(items);
});

router.get("/admin/all", protect, adminOnly, async (_req, res) => {
  const items = await Item.find().populate("reportedBy", "name email").sort({ createdAt: -1 });
  res.json(items);
});

router.get("/:id", async (req, res) => {
  try {
    const item = await Item.findById(req.params.id).populate("reportedBy", "name");
    if (!item) return res.status(404).json({ message: "Item not found." });
    res.json(item);
  } catch {
    res.status(400).json({ message: "Invalid item ID." });
  }
});

router.post("/", protect, upload.single("image"), async (req, res) => {
  try {
    const { name, category, description, location, date, type } = req.body;
    if (!name || !category || !description || !location || !date || !type) {
      return res.status(400).json({ message: "Please complete all required fields." });
    }
    if (!["lost", "found"].includes(type)) return res.status(400).json({ message: "Type must be lost or found." });

    const duplicates = await Item.find({
      name: { $regex: name.trim(), $options: "i" },
      location: { $regex: location.trim(), $options: "i" },
      status: "active"
    }).limit(3).select("name location type date");

    const item = await Item.create({
      name, category, description, location, date, type,
      image: req.file ? `/uploads/${req.file.filename}` : "",
      reportedBy: req.user._id
    });
    res.status(201).json({ message: "Item report created.", item, possibleDuplicates: duplicates });
  } catch (error) {
    res.status(400).json({ message: "Could not create item.", error: error.message });
  }
});

router.put("/:id", protect, async (req, res) => {
  try {
    const item = await Item.findById(req.params.id);
    if (!item) return res.status(404).json({ message: "Item not found." });
    if (String(item.reportedBy) !== String(req.user._id) && req.user.role !== "admin") {
      return res.status(403).json({ message: "You cannot edit this report." });
    }
    const allowed = ["name", "category", "description", "location", "date", "type", "status"];
    allowed.forEach(key => { if (req.body[key] !== undefined) item[key] = req.body[key]; });
    await item.save();
    res.json({ message: "Item updated.", item });
  } catch (error) {
    res.status(400).json({ message: "Update failed.", error: error.message });
  }
});

router.delete("/:id", protect, async (req, res) => {
  const item = await Item.findById(req.params.id);
  if (!item) return res.status(404).json({ message: "Item not found." });
  if (String(item.reportedBy) !== String(req.user._id) && req.user.role !== "admin") {
    return res.status(403).json({ message: "You cannot delete this report." });
  }
  await Claim.deleteMany({ item: item._id });
  await item.deleteOne();
  res.json({ message: "Item and related claims deleted." });
});

export default router;
