const express = require("express");
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const path = require("path");

if (!process.env.JWT_SECRET) {
  console.log("Missing JWT_SECRET in .env");
  process.exit(1);
}

const app = express();
app.use(express.json());

const PORT = process.env.PORT || 3000;
const CATEGORIES = ["Food", "Travel", "Recharge", "Shopping", "Subscriptions", "Other"];

const User = mongoose.model("User", new mongoose.Schema({
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true }
}));

const Expense = mongoose.model("Expense", new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  name: { type: String, required: true, trim: true },
  amount: { type: Number, required: true, min: 1 },
  date: { type: String, required: true, match: /^\d{4}-\d{2}-\d{2}$/ },
  category: { type: String, enum: CATEGORIES, default: "Other" }
}));

function makeToken(user) {
  return jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: "7d" });
}

// checks the token that the app sends with every request
function needLogin(req, res, next) {
  const token = (req.headers.authorization || "").replace("Bearer ", "");
  try {
    req.userId = jwt.verify(token, process.env.JWT_SECRET).id;
    next();
  } catch (err) {
    res.status(401).json({ error: "Please log in" });
  }
}

// show the app
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "..", "index.html"));
});

// create an account
app.post("/signup", async (req, res) => {
  const { email, password } = req.body || {};
  if (typeof email !== "string" || !/^\S+@\S+\.\S+$/.test(email)) {
    return res.status(400).json({ error: "Enter a valid email" });
  }
  if (typeof password !== "string" || password.length < 8) {
    return res.status(400).json({ error: "Password needs at least 8 characters" });
  }
  try {
    const user = await User.create({ email, password: await bcrypt.hash(password, 10) });
    res.status(201).json({ token: makeToken(user) });
  } catch (err) {
    if (err.code === 11000) return res.status(409).json({ error: "This email is already registered" });
    res.status(500).json({ error: "Could not sign up" });
  }
});

// log in
app.post("/login", async (req, res) => {
  const { email, password } = req.body || {};
  const user = typeof email === "string" && await User.findOne({ email: email.toLowerCase().trim() });
  const ok = user && typeof password === "string" && await bcrypt.compare(password, user.password);
  if (!ok) return res.status(401).json({ error: "Wrong email or password" });
  res.json({ token: makeToken(user) });
});

// show my expenses
app.get("/expenses", needLogin, async (req, res) => {
  res.json(await Expense.find({ user: req.userId }));
});

// add an expense
app.post("/expenses", needLogin, async (req, res) => {
  try {
    const { name, amount, date, category } = req.body || {};
    res.status(201).json(await Expense.create({ user: req.userId, name, amount, date, category }));
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// change a category
app.patch("/expenses/:id", needLogin, async (req, res) => {
  try {
    const { category } = req.body || {};
    await Expense.findOneAndUpdate({ _id: req.params.id, user: req.userId }, { category }, { runValidators: true });
    res.json({ message: "Updated" });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// delete one expense
app.delete("/expenses/:id", needLogin, async (req, res) => {
  try {
    await Expense.findOneAndDelete({ _id: req.params.id, user: req.userId });
    res.json({ message: "Deleted" });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

mongoose.connect(process.env.MONGO_URL)
  .then(() => app.listen(PORT, () => console.log("Server running on port " + PORT)))
  .catch(err => console.log("Database error:", err.message));