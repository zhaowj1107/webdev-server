import { v4 as uuidv4 } from "uuid";
import type { Database } from "../Database/index.ts";

export default function ModulesDao(db: Database) {
  const findModulesForCourse = (courseId: string) =>
    db.modules.filter((module) => module.course === courseId);
  const createModule = (module: any) => {
    const newModule = { lessons: [], ...module, _id: uuidv4() };
    db.modules = [...db.modules, newModule];
    return newModule;
  };
  const deleteModule = (moduleId: string) => {
    db.modules = db.modules.filter((module) => module._id !== moduleId);
  };
  const updateModule = (moduleId: string, moduleUpdates: any) => {
    const module = db.modules.find((m) => m._id === moduleId);
    if (!module) return undefined;
    Object.assign(module, moduleUpdates, { _id: moduleId });
    return module;
  };
  return { findModulesForCourse, createModule, deleteModule, updateModule };
}
