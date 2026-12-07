import type { Express, Request, Response } from "express";
import * as dao from "./dao.ts";

export default function EnrollmentRoutes(app: Express) {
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

  // POST /api/users/:userId/courses/:courseId (enroll)
  app.post("/api/users/:userId/courses/:courseId", async (req, res) => {
    const userId = resolveUserId(req, res);
    if (!userId) return;
    res.json(await dao.enrollUserInCourse(userId, String(req.params.courseId)));
  });

  // DELETE /api/users/:userId/courses/:courseId (unenroll)
  app.delete("/api/users/:userId/courses/:courseId", async (req, res) => {
    const userId = resolveUserId(req, res);
    if (!userId) return;
    res.json(await dao.unenrollUserFromCourse(userId, String(req.params.courseId)));
  });

  // GET /api/courses/:courseId/users (people enrolled)
  app.get("/api/courses/:courseId/users", async (req, res) => {
    res.json(await dao.findUsersForCourse(String(req.params.courseId)));
  });
}
