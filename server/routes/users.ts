import { Router } from "express";
import { UserModel } from "../models/User.js";

const router = Router();

router.get("/", async (_req, res) => {
  try {
    const users = await UserModel.find().lean();
    const withId = users.map((u) => ({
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
    const user = await UserModel.findById(req.params.id).lean();
    if (!user) return res.status(404).json({ error: "User not found" });
    const withId = { ...user, id: (user as any)._id.toHexString(), _id: undefined, __v: undefined };
    res.json(withId);
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

router.get("/email/:email", async (req, res) => {
  try {
    const user = await UserModel.findOne({ email: req.params.email }).lean();
    if (!user) return res.status(404).json({ error: "User not found" });
    const withId = { ...user, id: (user as any)._id.toHexString(), _id: undefined, __v: undefined };
    res.json(withId);
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

router.post("/", async (req, res) => {
  try {
    const newUser = await UserModel.create({
      name: req.body.name || 'New User',
      email: req.body.email,
      avatar: req.body.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&h=150&fit=crop',
      role: req.body.role || 'student',
      branch: req.body.branch || '',
      year: req.body.year || 1,
      skills: req.body.skills || [],
      interests: req.body.interests || [],
      projects: req.body.projects || [],
      events: req.body.events || [],
      badges: req.body.badges || [],
      tasksCompleted: 0
    });
    const withId = { ...newUser.toObject(), id: newUser._id.toHexString(), _id: undefined, __v: undefined };
    res.status(201).json(withId);
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

router.put("/:id", async (req, res) => {
  try {
    const updated = await UserModel.findByIdAndUpdate(req.params.id, req.body, { new: true }).lean();
    if (!updated) return res.status(404).json({ error: "User not found" });
    const withId = { ...updated, id: (updated as any)._id.toHexString(), _id: undefined, __v: undefined };
    res.json(withId);
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

export default router;
