import mongoose from "mongoose";
import { v4 as uuidv4 } from "uuid";

// §6.2.5: a small todos collection to practise CRUD before Kambaz
const todoSchema = new mongoose.Schema(
  {
    _id: { type: String, default: () => uuidv4() },
    title: { type: String, required: true },
    description: String,
    completed: { type: Boolean, default: false },
  },
  {
    collection: "todos",
    timestamps: true,
    toJSON: {
      transform: (_doc, ret: any) => {
        ret.id = ret._id;
        delete ret.__v;
        return ret;
      },
    },
  },
);

export default mongoose.model("TodoModel", todoSchema);
