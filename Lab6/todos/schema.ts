import mongoose from "mongoose";
const todoSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    completed: { type: Boolean, default: false },
  },
  {
    collection: "todos",
    toJSON: {
      virtuals: true,
      versionKey: false,
      transform: (_doc: any, ret: any) => {
        ret.id = String(ret._id);
        return ret;
      },
    },
  }
);
export default todoSchema;
