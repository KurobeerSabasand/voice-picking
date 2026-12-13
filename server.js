import express from "express";
import cors from "cors";
import {
  getNextPick,
  completePick,
  getPickById,
  resetPickTasks,
} from "./db.js";
import jwt from "jsonwebtoken";

const app = express();
const JWT_SECRET = "my-secret-key";

app.use(cors({ origin: "https://voice-picking-frontend.vercel.app" }));
app.use(express.json());
app.use(express.static("public"));

function authenticateToken(req, res, next) {
  const authHeader = req.headers.authorization;
  const token = authHeader && authHeader.split(" ")[1];
  if (!token) {
    return res.status(401).json({ message: "Token required" });
  }
  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ message: "Invalid token" });
    }
    req.user = user;
    next();
  });
}

app.post("/login", (req, res) => {
  const { username, password } = req.body;
  if (username === "admin" && password === "password") {
    const token = jwt.sign(
      {
        username,
      },
      JWT_SECRET,
      {
        expiresIn: "1h",
      },
    );
    return res.json({
      token,
    });
  }
  res.status(401).json({
    message: "認証失敗",
  });
});

app.get("/api/picks/next", authenticateToken, (req, res) => {
  const nextPick = getNextPick();
  if (!nextPick) {
    return res.json(null);
  }
  res.json(nextPick);
});

app.post("/api/picks/:id/complete", (req, res) => {
  const id = Number(req.params.id);
  const result = completePick(id);
  res.json({
    success: result.changes > 0,
  });
});

app.post("/api/check-location", (req, res) => {
  const { id, checkDigit } = req.body;
  const pick = getPickById(id);
  if (!pick) {
    return res.status(404).json({
      success: false,
    });
  }
  const valid = pick.check_digit === checkDigit;
  res.json({
    success: valid,
  });
});

app.post("/api/test/reset", (req, res) => {
  const result = resetPickTasks();
  res.json({
    success: true,
    updated: result.changes,
  });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on ${PORT}`);
});
