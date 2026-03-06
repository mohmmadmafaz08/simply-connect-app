import { Router } from "express";
import { ProjectModel } from "../models/Project.js";

const router = Router();

router.get("/", async (_req, res) => {
  try {
    const list = await ProjectModel.find().lean();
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
    const doc = await ProjectModel.findById(req.params.id).lean();
    if (!doc) return res.status(404).json({ error: "Not found" });
    res.json({ ...doc, id: (doc as any)._id.toHexString(), _id: undefined, __v: undefined });
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

router.post("/", async (req, res) => {
  try {
    const created = await ProjectModel.create(req.body);
    res.status(201).json(created.toJSON());
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

export default router;
