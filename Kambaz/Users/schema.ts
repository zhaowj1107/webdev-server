import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    _id: String,
    username: { type: String, required: true, unique: true },
    // Never sent back to the browser (see toJSON below)
    password: { type: String, required: true },
    firstName: String,
    lastName: String,
    email: String,
    dob: String,
    role: {
      type: String,
      enum: ["STUDENT", "FACULTY", "ADMIN", "USER", "TA"],
      default: "USER",
    },
    loginId: String,
    section: String,
    lastActivity: String,
    totalActivity: String,
  },
  {
    collection: "users",
    toJSON: {
      transform: (_doc, ret: any) => {
        delete ret.password;
        delete ret.__v;
        return ret;
      },
    },
  },
);

export default userSchema;
