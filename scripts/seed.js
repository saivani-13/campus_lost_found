import dotenv from "dotenv";
import bcrypt from "bcryptjs";
import connectDB from "../config/db.js";
import User from "../models/User.js";
import Item from "../models/Item.js";

dotenv.config();
await connectDB();

const adminEmail = "admin@campusconnect.edu";
let admin = await User.findOne({ email: adminEmail });
if (!admin) {
  admin = await User.create({ name: "Campus Admin", email: adminEmail, password: await bcrypt.hash("Admin123!", 12), role: "admin" });
}
let demo = await User.findOne({ email: "student@campusconnect.edu" });
if (!demo) {
  demo = await User.create({ name: "Demo Student", email: "student@campusconnect.edu", password: await bcrypt.hash("Student123!", 12) });
}
if (await Item.countDocuments() === 0) {
  const records = [["Black Backpack", "Bags", "Black backpack with a small mountain logo.", "Library, Block A", "lost"], ["Blue Water Bottle", "Bottles", "Reusable blue steel bottle with a dent near the base.", "Cafeteria", "found"], ["Silver Wrist Watch", "Watches", "Silver analog watch with a black strap.", "Auditorium", "found"], ["Wireless Earbuds", "Electronics", "White wireless earbuds in a charging case.", "Computer Lab 2", "lost"], ["Engineering Notebook", "Books & Stationery", "Blue ruled notebook with handwritten notes.", "Block C, Room 204", "found"], ["House Keys", "Accessories", "Three keys attached to a red keychain.", "Main Gate", "lost"], ["Brown Wallet", "Accessories", "Brown leather wallet; contains an ID card.", "Sports Complex", "found"], ["Scientific Calculator", "Electronics", "Casio scientific calculator, black colour.", "Block B", "lost"], ["Grey Hoodie", "Clothing", "Grey hoodie, medium size.", "Cafeteria", "found"], ["USB Drive", "Electronics", "32GB black USB drive.", "Library, Block A", "lost"]].map(([name, category, description, location, type], index) => ({
    name, category, description, location, type,
    date: new Date(Date.now() - index * 86400000),
    reportedBy: demo._id
  }));
  await Item.insertMany(records);
}
console.log("Seed complete. Admin: admin@campusconnect.edu / Admin123!");
console.log("Demo student: student@campusconnect.edu / Student123!");
process.exit(0);
