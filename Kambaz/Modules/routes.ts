import type { Express, Request, Response } from "express";
import ModulesDao from "./dao.ts";
import type { Database } from "../Database/index.ts";

export default function ModuleRoutes(app: Express, db: Database) {
  const dao = ModulesDao(db);

  const findModulesForCourse = (req: Request, res: Response) => {
    res.json(dao.findModulesForCourse(String(req.params.courseId)));
  };

  const createModuleForCourse = (req: Request, res: Response) => {
    const module = { ...req.body, course: String(req.params.courseId) };
    res.json(dao.createModule(module));
  };

  const deleteModule = (req: Request, res: Response) => {
    dao.deleteModule(String(req.params.moduleId));
    res.sendStatus(200);
  };

  const updateModule = (req: Request, res: Response) => {
    const { editing, ...updates } = req.body;
    const module = dao.updateModule(String(req.params.moduleId), updates);
    if (!module) {
      res.sendStatus(404);
      return;
    }
    res.json(module);
  };

  app.get("/api/courses/:courseId/modules", findModulesForCourse);
  app.post("/api/courses/:courseId/modules", createModuleForCourse);
  app.delete("/api/modules/:moduleId", deleteModule);
  app.put("/api/modules/:moduleId", updateModule);
}
