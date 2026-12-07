import type { Express, Request, Response } from "express";
import * as dao from "./dao.ts";
import { requireEditor } from "../auth.ts";

export default function AssignmentRoutes(app: Express) {
  app.get("/api/courses/:courseId/assignments", async (req: Request, res: Response) => {
    res.json(await dao.findAssignmentsForCourse(String(req.params.courseId)));
  });

  app.post("/api/courses/:courseId/assignments", requireEditor, async (req: Request, res: Response) => {
    const assignment = { ...(req.body ?? {}), course: String(req.params.courseId) };
    if (!assignment.title) {
      res.status(400).json({ message: "title is required" });
      return;
    }
    res.json(await dao.createAssignment(assignment));
  });

  app.get("/api/assignments/:assignmentId", async (req: Request, res: Response) => {
    const assignment = await dao.findAssignmentById(String(req.params.assignmentId));
    if (!assignment) {
      res.sendStatus(404);
      return;
    }
    res.json(assignment);
  });

  app.put("/api/assignments/:assignmentId", requireEditor, async (req: Request, res: Response) => {
    const assignmentId = String(req.params.assignmentId);
    await dao.updateAssignment(assignmentId, req.body ?? {});
    const assignment = await dao.findAssignmentById(assignmentId);
    if (!assignment) {
      res.sendStatus(404);
      return;
    }
    res.json(assignment);
  });

  app.delete("/api/assignments/:assignmentId", requireEditor, async (req: Request, res: Response) => {
    res.json(await dao.deleteAssignment(String(req.params.assignmentId)));
  });
}
