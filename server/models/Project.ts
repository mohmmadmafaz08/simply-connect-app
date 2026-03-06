import mongoose from "mongoose";

const projectSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    description: { type: String, default: "" },
    tags: [{ type: String }],
    members: [{ type: String }],
    owner: { type: String, default: "" },
    status: { type: String, enum: ["ongoing", "completed", "idea"], default: "idea" },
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

export const ProjectModel = mongoose.model("Project", projectSchema);
