import { Router } from "express";
import { FeedbackModel } from "../models/Feedback.js";

const router = Router();

// Get all feedback for a user (populate reviewer name/avatar and event title)
router.get("/user/:userId", async (req, res) => {
    try {
        const list = await FeedbackModel.find({ toUserId: req.params.userId })
            .populate("fromUserId", "name avatar")
            .populate("eventId", "title type")
            .sort({ createdAt: -1 })
            .lean();

        const withId = list.map((f) => {
            const fromUser = f.fromUserId as any;
            const event = f.eventId as any;
            return {
                id: (f as any)._id.toHexString(),
                fromUser: fromUser
                    ? { id: fromUser._id?.toHexString(), name: fromUser.name, avatar: fromUser.avatar }
                    : null,
                event: event
                    ? { id: event._id?.toHexString(), title: event.title, type: event.type }
                    : null,
                rating: f.rating,
                skillRatings: f.skillRatings instanceof Map ? Object.fromEntries(f.skillRatings) : f.skillRatings,
                comment: f.comment,
                createdAt: (f as any).createdAt,
            };
        });
        res.json(withId);
    } catch (err) {
        res.status(500).json({ error: (err as Error).message });
    }
});

// Get aggregated feedback summary for a user
router.get("/user/:userId/summary", async (req, res) => {
    try {
        const list = await FeedbackModel.find({ toUserId: req.params.userId }).lean();
        if (list.length === 0) {
            return res.json({ averageRating: 0, totalReviews: 0, skillAverages: {} });
        }

        const totalRating = list.reduce((sum, f) => sum + f.rating, 0);
        const averageRating = Math.round((totalRating / list.length) * 10) / 10;

        // Aggregate skill ratings
        const skillTotals: Record<string, { sum: number; count: number }> = {};
        for (const f of list) {
            const sr = f.skillRatings instanceof Map ? Object.fromEntries(f.skillRatings) : (f.skillRatings || {});
            for (const [skill, val] of Object.entries(sr)) {
                if (!skillTotals[skill]) skillTotals[skill] = { sum: 0, count: 0 };
                skillTotals[skill].sum += val as number;
                skillTotals[skill].count += 1;
            }
        }

        const skillAverages: Record<string, number> = {};
        for (const [skill, { sum, count }] of Object.entries(skillTotals)) {
            skillAverages[skill] = Math.round((sum / count) * 10) / 10;
        }

        res.json({ averageRating, totalReviews: list.length, skillAverages });
    } catch (err) {
        res.status(500).json({ error: (err as Error).message });
    }
});

// Submit new feedback
router.post("/", async (req, res) => {
    try {
        const { fromUserId, toUserId, eventId, rating, skillRatings, comment } = req.body;
        if (!fromUserId || !toUserId || !eventId || !rating) {
            return res.status(400).json({ error: "fromUserId, toUserId, eventId, and rating are required" });
        }
        if (fromUserId === toUserId) {
            return res.status(400).json({ error: "Cannot leave feedback for yourself" });
        }
        const created = await FeedbackModel.create({
            fromUserId,
            toUserId,
            eventId,
            rating,
            skillRatings: skillRatings || {},
            comment: comment || "",
        });
        res.status(201).json(created.toJSON());
    } catch (err: any) {
        if (err.code === 11000) {
            return res.status(409).json({ error: "You have already submitted feedback for this user for this event" });
        }
        res.status(500).json({ error: (err as Error).message });
    }
});

export default router;
