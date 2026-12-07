import mongoose from "mongoose";

const lessonSchema = new mongoose.Schema({
  _id: String,
  name: String,
  description: String,
  module: String,
});

// §6.4.2: modules live in their own collection with a course foreign key
const moduleSchema = new mongoose.Schema(
  {
    _id: String,
    name: { type: String, required: true },
    description: String,
    course: { type: String, ref: "CourseModel", required: true },
    lessons: [lessonSchema],
  },
  {
    collection: "modules",
    toJSON: {
      transform: (_doc, ret: any) => {
        delete ret.__v;
        return ret;
      },
    },
  },
);

export default moduleSchema;
