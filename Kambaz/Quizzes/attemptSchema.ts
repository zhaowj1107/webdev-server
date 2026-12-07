import mongoose from "mongoose";

const answerSchema = new mongoose.Schema(
  {
    question: String, // question _id
    answer: mongoose.Schema.Types.Mixed, // choice _id, boolean, or text
    correct: Boolean,
    points: Number, // points earned
  },
  { _id: false },
);

// One document per submitted attempt, stored per student
const attemptSchema = new mongoose.Schema(
  {
    _id: String,
    quiz: { type: String, ref: "QuizModel", required: true },
    course: String,
    user: { type: String, ref: "UserModel", required: true },
    attempt: Number, // 1, 2, 3 ...
    answers: [answerSchema],
    score: Number,
    totalPoints: Number,
    startedAt: Date,
    submittedAt: Date,
  },
  {
    collection: "quizAttempts",
    toJSON: {
      transform: (_doc, ret: any) => {
        delete ret.__v;
        return ret;
      },
    },
  },
);

export const AttemptModel = mongoose.model("QuizAttemptModel", attemptSchema);
