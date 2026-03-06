import { Router } from "express";
import { MicroTaskModel } from "../models/MicroTask.js";

const router = Router();

router.get("/", async (_req, res) => {
  try {
    const list = await MicroTaskModel.find().lean();
    const withId = list.map((u) => ({
      ...u,
      id: (u as any)._id.toHexString(),
      _id: undefined,
      __v: undefined,
    }));
    res.json(withId);
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const doc = await MicroTaskModel.findById(req.params.id).lean();
    if (!doc) return res.status(404).json({ error: "Not found" });
    res.json({ ...doc, id: (doc as any)._id.toHexString(), _id: undefined, __v: undefined });
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

router.post("/", async (req, res) => {
  try {
    const body = { ...req.body, createdAt: req.body.createdAt || new Date().toISOString().slice(0, 10) };
    const created = await MicroTaskModel.create(body);
    res.status(201).json(created.toJSON());
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

// Accept/help out with a task
router.patch("/:id/accept", async (req, res) => {
  try {
    const { helperId, helperName } = req.body;
    if (!helperId || !helperName) {
      return res.status(400).json({ error: "helperId and helperName are required" });
    }
    const doc = await MicroTaskModel.findById(req.params.id);
    if (!doc) return res.status(404).json({ error: "Not found" });
    if ((doc as any).status !== "open") {
      return res.status(409).json({ error: "Task is already accepted" });
    }
    (doc as any).status = "accepted";
    (doc as any).helperId = helperId;
    (doc as any).helperName = helperName;
    await doc.save();
    res.json(doc.toJSON());
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

// Get leaderboard (aggregate helpers by number of tasks accepted/completed)
router.get("/stats/leaderboard", async (_req, res) => {
  try {
    const tasks = await MicroTaskModel.find({
      status: { $in: ["accepted", "completed"] },
      helperName: { $ne: "" },
    }).lean();
    const helpers: Record<string, { name: string; count: number }> = {};
    for (const t of tasks) {
      const name = (t as any).helperName || "Unknown";
      const id = (t as any).helperId || name;
      if (!helpers[id]) helpers[id] = { name, count: 0 };
      helpers[id].count += 1;
    }
    const leaderboard = Object.entries(helpers)
      .map(([id, { name, count }]) => ({ id, name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10);
    res.json(leaderboard);
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

export default router;
