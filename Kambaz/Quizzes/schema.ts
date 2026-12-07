import mongoose from "mongoose";

const choiceSchema = new mongoose.Schema({
  _id: String,
  text: { type: String, default: "" },
  correct: { type: Boolean, default: false },
});

export const QUESTION_TYPES = ["MULTIPLE_CHOICE", "TRUE_FALSE", "FILL_IN_BLANK"];

const questionSchema = new mongoose.Schema({
  _id: String,
  type: { type: String, enum: QUESTION_TYPES, default: "MULTIPLE_CHOICE" },
  title: { type: String, default: "Question" },
  points: { type: Number, default: 1 },
  question: { type: String, default: "" }, // HTML from the WYSIWYG editor
  choices: [choiceSchema], // multiple choice
  correctAnswer: { type: Boolean, default: true }, // true / false
  blanks: [String], // fill in the blank: accepted answers (case-insensitive)
});

const quizSchema = new mongoose.Schema(
  {
    _id: String,
    course: { type: String, ref: "CourseModel", required: true },
    title: { type: String, default: "Unnamed Quiz" },
    description: { type: String, default: "" },
    quizType: {
      type: String,
      enum: ["GRADED_QUIZ", "PRACTICE_QUIZ", "GRADED_SURVEY", "UNGRADED_SURVEY"],
      default: "GRADED_QUIZ",
    },
    points: { type: Number, default: 0 }, // sum of question points
    assignmentGroup: {
      type: String,
      enum: ["QUIZZES", "EXAMS", "ASSIGNMENTS", "PROJECT"],
      default: "QUIZZES",
    },
    shuffleAnswers: { type: Boolean, default: true },
    timeLimit: { type: Number, default: 20 }, // minutes, 0 = no limit
    multipleAttempts: { type: Boolean, default: false },
    howManyAttempts: { type: Number, default: 1 },
    showCorrectAnswers: {
      type: String,
      enum: ["IMMEDIATELY", "AFTER_LAST_ATTEMPT", "AFTER_DUE_DATE", "NEVER"],
      default: "IMMEDIATELY",
    },
    accessCode: { type: String, default: "" },
    oneQuestionAtATime: { type: Boolean, default: true },
    webcamRequired: { type: Boolean, default: false },
    lockQuestionsAfterAnswering: { type: Boolean, default: false },
    dueDate: Date,
    availableDate: Date,
    untilDate: Date,
    published: { type: Boolean, default: false },
    questions: [questionSchema],
  },
  {
    collection: "quizzes",
    timestamps: true,
    toJSON: {
      transform: (_doc, ret: any) => {
        delete ret.__v;
        return ret;
      },
    },
  },
);

export default quizSchema;
