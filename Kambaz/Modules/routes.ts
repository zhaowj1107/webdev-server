import type { Express, Request, Response } from "express";
import * as dao from "./dao.ts";
import { requireEditor } from "../auth.ts";

export default function ModuleRoutes(app: Express) {
  app.get("/api/courses/:courseId/modules", async (req: Request, res: Response) => {
    res.json(await dao.findModulesForCourse(String(req.params.courseId)));
  });

  app.post("/api/courses/:courseId/modules", requireEditor, async (req: Request, res: Response) => {
    const module = { ...(req.body ?? {}), course: String(req.params.courseId) };
    if (!module.name) {
      res.status(400).json({ message: "name is required" });
      return;
    }
    res.json(await dao.createModule(module));
  });

  app.delete("/api/modules/:moduleId", requireEditor, async (req: Request, res: Response) => {
    res.json(await dao.deleteModule(String(req.params.moduleId)));
  });

  app.put("/api/modules/:moduleId", requireEditor, async (req: Request, res: Response) => {
    const moduleId = String(req.params.moduleId);
    await dao.updateModule(moduleId, req.body ?? {});
    const module = await dao.findModuleById(moduleId);
    if (!module) {
      res.sendStatus(404);
      return;
    }
    res.json(module);
  });
}
