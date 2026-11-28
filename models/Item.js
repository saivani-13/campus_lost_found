import mongoose from "mongoose";

const itemSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 100 },
  category: { type: String, required: true },
  description: { type: String, required: true, maxlength: 1000 },
  location: { type: String, required: true },
  date: { type: Date, required: true },
  type: { type: String, enum: ["lost", "found"], required: true },
  image: { type: String, default: "" },
  status: { type: String, enum: ["active", "claimed", "returned", "rejected"], default: "active" },
  reportedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true }
}, { timestamps: true });

itemSchema.index({ name: "text", description: "text", location: "text" });
export default mongoose.model("Item", itemSchema);
