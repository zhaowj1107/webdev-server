import type { Express, Request, Response } from "express";
import EnrollmentsDao from "./dao.ts";
import type { Database } from "../Database/index.ts";

export default function EnrollmentRoutes(app: Express, db: Database) {
  const dao = EnrollmentsDao(db);

  // "current" means the signed-in user from the session
  const resolveUserId = (req: Request, res: Response) => {
    const userId = String(req.params.userId);
    if (userId !== "current") return userId;
    const currentUser = req.session["currentUser"];
    if (!currentUser) {
      res.sendStatus(401);
      return undefined;
    }
    return currentUser._id as string;
  };

  app.post("/api/users/:userId/courses/:courseId", (req, res) => {
    const userId = resolveUserId(req, res);
    if (!userId) return;
    dao.enrollUserInCourse(userId, String(req.params.courseId));
    res.sendStatus(200);
  });

  app.delete("/api/users/:userId/courses/:courseId", (req, res) => {
    const userId = resolveUserId(req, res);
    if (!userId) return;
    dao.unenrollUserFromCourse(userId, String(req.params.courseId));
    res.sendStatus(200);
  });

  // People table (optional §5.4.9)
  app.get("/api/courses/:courseId/users", (req, res) => {
    res.json(dao.findUsersForCourse(String(req.params.courseId)));
  });
}
