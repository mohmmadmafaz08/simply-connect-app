import mongoose from "mongoose";

const eventSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    description: { type: String, default: "" },
    date: { type: String, required: true },
    location: { type: String, default: "" },
    type: { type: String, enum: ["hackathon", "workshop", "seminar", "meetup", "conference"], required: true },
    organizer: { type: String, default: "" },
    capacity: { type: Number, default: 0 },
    registeredCount: { type: Number, default: 0 },
    tags: [{ type: String }],
    image: { type: String, default: "" },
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

export const EventModel = mongoose.model("Event", eventSchema);
