import mongoose from "mongoose";

const courseSchema = new mongoose.Schema(
  {
    _id: String,
    name: { type: String, required: true },
    number: String,
    // Dates stay "YYYY-MM-DD" strings so <input type="date"> can use them as is
    startDate: String,
    endDate: String,
    department: String,
    credits: Number,
    description: String,
    image: String,
    term: String,
  },
  {
    collection: "courses",
    toJSON: {
      transform: (_doc, ret: any) => {
        delete ret.__v;
        return ret;
      },
    },
  },
);

export default courseSchema;
