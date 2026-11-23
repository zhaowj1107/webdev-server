import type { Express, Request, Response } from "express";
import AssignmentsDao from "./dao.ts";
import type { Database } from "../Database/index.ts";

export default function AssignmentRoutes(app: Express, db: Database) {
  const dao = AssignmentsDao(db);

  app.get("/api/courses/:courseId/assignments", (req: Request, res: Response) => {
    res.json(dao.findAssignmentsForCourse(String(req.params.courseId)));
  });

  app.post("/api/courses/:courseId/assignments", (req: Request, res: Response) => {
    const { _id, ...assignment } = req.body;
    res.json(dao.createAssignment({ ...assignment, course: String(req.params.courseId) }));
  });

  app.get("/api/assignments/:assignmentId", (req: Request, res: Response) => {
    const assignment = dao.findAssignmentById(String(req.params.assignmentId));
    if (!assignment) {
      res.sendStatus(404);
      return;
    }
    res.json(assignment);
  });

  app.put("/api/assignments/:assignmentId", (req: Request, res: Response) => {
    const assignment = dao.updateAssignment(String(req.params.assignmentId), req.body);
    if (!assignment) {
      res.sendStatus(404);
      return;
    }
    res.json(assignment);
  });

  app.delete("/api/assignments/:assignmentId", (req: Request, res: Response) => {
    dao.deleteAssignment(String(req.params.assignmentId));
    res.sendStatus(200);
  });
}
