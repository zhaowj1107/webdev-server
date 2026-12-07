import { v4 as uuidv4 } from "uuid";
import model from "./model.ts";

export const findModulesForCourse = (courseId: string) =>
  model.find({ course: courseId });
export const findModuleById = (moduleId: string) => model.findById(moduleId);
export const createModule = (module: any) => {
  const { _id, editing, ...rest } = module;
  return model.create({ description: "", lessons: [], ...rest, _id: uuidv4() });
};
export const deleteModule = (moduleId: string) =>
  model.deleteOne({ _id: moduleId });
export const deleteModulesForCourse = (courseId: string) =>
  model.deleteMany({ course: courseId });
export const updateModule = (moduleId: string, moduleUpdates: any) => {
  const { _id, editing, ...updates } = moduleUpdates;
  return model.updateOne({ _id: moduleId }, { $set: updates });
};
