import mongoose from "mongoose";

const feedbackSchema = new mongoose.Schema(
    {
        fromUserId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
        toUserId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
        eventId: { type: mongoose.Schema.Types.ObjectId, ref: "Event", required: true },
        rating: { type: Number, required: true, min: 1, max: 5 },
        skillRatings: { type: Map, of: Number, default: {} },
        comment: { type: String, default: "" },
    },
    {
        timestamps: true,
        toJSON: {
            virtuals: true,
            transform(_doc, ret) {
                ret.id = ret._id.toHexString();
                delete ret._id;
                delete ret.__v;
                return ret;
            },
        },
    }
);

// Prevent duplicate reviews: one review per (reviewer, reviewee, event)
feedbackSchema.index({ fromUserId: 1, toUserId: 1, eventId: 1 }, { unique: true });

export const FeedbackModel = mongoose.model("Feedback", feedbackSchema);
