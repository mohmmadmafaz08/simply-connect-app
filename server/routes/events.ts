import { Router } from "express";
import { EventModel } from "../models/Event.js";

const router = Router();

router.get("/", async (_req, res) => {
  try {
    const list = await EventModel.find().lean();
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
    const doc = await EventModel.findById(req.params.id).lean();
    if (!doc) return res.status(404).json({ error: "Not found" });
    res.json({ ...doc, id: (doc as any)._id.toHexString(), _id: undefined, __v: undefined });
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

router.post("/", async (req, res) => {
  try {
    const created = await EventModel.create(req.body);
    res.status(201).json(created.toJSON());
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

export default router;
