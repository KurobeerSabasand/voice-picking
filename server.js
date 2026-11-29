import express from "express";
import cors from "cors";
import { getNextPick, completePick, getPickById } from "./db.js";

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.static("public"));

app.get("/api/picks/next", (req, res) => {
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

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on ${PORT}`);
});
