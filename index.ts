import "dotenv/config";
import express from "express";
import cors from "cors";
import session from "express-session";
import Hello from "./Hello.ts";
import Lab5 from "./Lab5/index.ts";
import db from "./Kambaz/Database/index.ts";
import UserRoutes from "./Kambaz/Users/routes.ts";
import CourseRoutes from "./Kambaz/Courses/routes.ts";
import ModuleRoutes from "./Kambaz/Modules/routes.ts";
import AssignmentRoutes from "./Kambaz/Assignments/routes.ts";
import EnrollmentRoutes from "./Kambaz/Enrollments/routes.ts";

const app = express();

// CLIENT_URL may list several origins separated by commas. Vercel preview
// deployments of webdev-client (e.g. webdev-client-git-a5-...) are allowed too.
const allowedOrigins = (process.env.CLIENT_URL || "http://localhost:3000")
  .split(",")
  .map((origin) => origin.trim().replace(/\/$/, ""));
app.use(
  cors({
    credentials: true,
    origin: (origin, callback) => {
      if (
        !origin ||
        allowedOrigins.includes(origin) ||
        /^https:\/\/webdev-client[a-z0-9-]*\.vercel\.app$/.test(origin)
      ) {
        callback(null, true);
      } else {
        callback(null, false);
      }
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
UserRoutes(app, db);
CourseRoutes(app, db);
ModuleRoutes(app, db);
AssignmentRoutes(app, db);
EnrollmentRoutes(app, db);

const port = process.env.PORT || 4000;
app.listen(port, () => {
  console.log(`Kambaz server listening on port ${port}`);
});
