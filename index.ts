import "dotenv/config";
import express from "express";
import cors from "cors";
import session from "express-session";
import mongoose from "mongoose";
import Hello from "./Hello.ts";
import Lab5 from "./Lab5/index.ts";
import Lab6 from "./Lab6/index.ts";
import UserRoutes from "./Kambaz/Users/routes.ts";
import CourseRoutes from "./Kambaz/Courses/routes.ts";
import ModuleRoutes from "./Kambaz/Modules/routes.ts";
import AssignmentRoutes from "./Kambaz/Assignments/routes.ts";
import EnrollmentRoutes from "./Kambaz/Enrollments/routes.ts";
import QuizRoutes from "./Kambaz/Quizzes/routes.ts";
import { seedIfEmpty } from "./Kambaz/Database/seed.ts";

// §6.2.2: the connection string comes from the environment (Atlas on Render)
const CONNECTION_STRING =
  process.env.DATABASE_CONNECTION_STRING || "mongodb://127.0.0.1:27017/kambaz";
mongoose
  .connect(CONNECTION_STRING)
  .then(async () => {
    console.log(`MongoDB connected: database "${mongoose.connection.name}"`);
    await seedIfEmpty();
  })
  .catch((error) => {
    console.error("MongoDB connection failed:", error.message);
  });

const app = express();

// CLIENT_URL may list several origins separated by commas. Vercel preview
// deployments of webdev-client (e.g. webdev-client-git-ch6-...) are allowed too.
const allowedOrigins = (process.env.CLIENT_URL || "http://localhost:3000")
  .split(",")
  .map((origin) => origin.trim().replace(/\/$/, ""));
app.use(
  cors({
    credentials: true,
    origin: (origin, callback) => {
      callback(
        null,
        !origin ||
          allowedOrigins.includes(origin) ||
          /^https:\/\/webdev-client[a-z0-9-]*\.vercel\.app$/.test(origin),
      );
    },
  }),
);

const sessionOptions: session.SessionOptions = {
  secret: process.env.SESSION_SECRET || "kambaz",
  resave: false,
  saveUninitialized: false,
};
if (process.env.SERVER_ENV !== "development") {
  app.set("trust proxy", 1);
  sessionOptions.proxy = true;
  sessionOptions.cookie = {
    sameSite: "none",
    secure: true,
  };
}
app.use(session(sessionOptions));
app.use(express.json());

Hello(app);
Lab5(app);
Lab6(app);
UserRoutes(app);
CourseRoutes(app);
ModuleRoutes(app);
AssignmentRoutes(app);
EnrollmentRoutes(app);
QuizRoutes(app);

const port = process.env.PORT || 4000;
app.listen(port, () => {
  console.log(`Kambaz server listening on port ${port}`);
});
