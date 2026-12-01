const express = require("express");
const fs = require("fs");
const path = require("path");
const app = express();
const PORT = process.env.PORT || 3000;
const DATA_FILE = path.join(__dirname, "data", "wallet.json");

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

function loadData() {
  try { return JSON.parse(fs.readFileSync(DATA_FILE, "utf8")); }
  catch {
    const initial = {
      profile: { name: "Alex Morgan", email: "alex@example.com", walletId: "NOVA-2048" },
      balance: 8420.50,
      transactions: [
        { id: "TXN-1004", title: "Coffee House", category: "Food & Drink", amount: -180, date: new Date(Date.now()-3600000).toISOString(), status: "Success" },
        { id: "TXN-1003", title: "Wallet top up", category: "Add money", amount: 2000, date: new Date(Date.now()-86400000).toISOString(), status: "Success" },
        { id: "TXN-1002", title: "Priya Sharma", category: "Transfer", amount: -750, date: new Date(Date.now()-172800000).toISOString(), status: "Success" },
        { id: "TXN-1001", title: "Cashback reward", category: "Reward", amount: 50, date: new Date(Date.now()-259200000).toISOString(), status: "Success" }
      ]
    };
    fs.mkdirSync(path.dirname(DATA_FILE), { recursive: true });
    fs.writeFileSync(DATA_FILE, JSON.stringify(initial, null, 2));
    return initial;
  }
}
let db = loadData();
function save() { fs.writeFileSync(DATA_FILE, JSON.stringify(db, null, 2)); }

app.get("/api/wallet", (req, res) => {
  res.json({ profile: db.profile, balance: db.balance, transactions: db.transactions });
});

app.post("/api/topup", (req, res) => {
  const amount = Number(req.body.amount);
  if (!Number.isFinite(amount) || amount < 1 || amount > 100000) return res.status(400).json({ error: "Enter an amount between ₹1 and ₹1,00,000." });
  db.balance = Math.round((db.balance + amount) * 100) / 100;
  db.transactions.unshift({ id: "TXN-" + Date.now(), title: "Wallet top up", category: "Add money", amount, date: new Date().toISOString(), status: "Success" });
  save();
  res.json({ message: "Money added to demo wallet.", balance: db.balance });
});

app.post("/api/pay", (req, res) => {
  const { recipient, amount, pin, voice } = req.body;
  const value = Number(amount);
  if (!recipient || String(recipient).trim().length < 2) return res.status(400).json({ error: "Enter a valid recipient name." });
  if (!Number.isFinite(value) || value <= 0 || value > 100000) return res.status(400).json({ error: "Enter a valid amount." });
  if (String(pin) !== "1234") return res.status(401).json({ error: "Incorrect demo PIN. Use 1234." });
  if (value > db.balance) return res.status(400).json({ error: "Insufficient wallet balance." });
  db.balance = Math.round((db.balance - value) * 100) / 100;
  const transaction = {
    id: "TXN-" + Date.now(), title: String(recipient).trim(), category: voice ? "Voice payment" : "Transfer",
    amount: -value, date: new Date().toISOString(), status: "Success"
  };
  db.transactions.unshift(transaction);
  save();
  res.json({ message: "Demo payment successful.", balance: db.balance, transaction });
});

app.listen(PORT, () => console.log(`Nova Wallet running at http://localhost:${PORT}`));