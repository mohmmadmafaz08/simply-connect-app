import { Router } from "express";
import { ConnectionModel } from "../models/Connection.js";

const router = Router();

router.post("/", async (req, res) => {
  try {
    const { fromUserId, toUserId } = req.body || {};
    if (!fromUserId || !toUserId) {
      return res.status(400).json({ error: "fromUserId and toUserId are required" });
    }

    const existing = await ConnectionModel.findOne({ fromUserId, toUserId }).lean();
    if (existing) {
      return res.status(200).json(existing);
    }

    const created = await ConnectionModel.create({ fromUserId, toUserId, status: "pending" });
    res.status(201).json(created.toJSON());
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

router.get("/user/:userId", async (req, res) => {
  try {
    const { userId } = req.params;
    const list = await ConnectionModel.find({
      $or: [{ fromUserId: userId }, { toUserId: userId }],
    }).lean();
    res.json(list);
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

export default router;

