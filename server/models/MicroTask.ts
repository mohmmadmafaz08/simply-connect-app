import mongoose from "mongoose";

const microTaskSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    description: { type: String, default: "" },
    author: { type: String, required: true },
    skillsRequired: [{ type: String }],
    reward: { type: String, default: "" },
    createdAt: { type: String, required: true },
    status: { type: String, enum: ["open", "accepted", "completed"], default: "open" },
    helperId: { type: String, default: "" },
    helperName: { type: String, default: "" },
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

export const MicroTaskModel = mongoose.model("MicroTask", microTaskSchema);
