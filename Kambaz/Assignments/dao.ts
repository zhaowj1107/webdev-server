import { v4 as uuidv4 } from "uuid";
import model from "./model.ts";

export const findAssignmentsForCourse = (courseId: string) =>
  model.find({ course: courseId });
export const findAssignmentById = (assignmentId: string) =>
  model.findById(assignmentId);
export const createAssignment = (assignment: any) => {
  const { _id, ...rest } = assignment;
  return model.create({ ...rest, _id: uuidv4() });
};
export const updateAssignment = (assignmentId: string, updates: any) => {
  const { _id, ...rest } = updates;
  return model.updateOne({ _id: assignmentId }, { $set: rest });
};
export const deleteAssignment = (assignmentId: string) =>
  model.deleteOne({ _id: assignmentId });
export const deleteAssignmentsForCourse = (courseId: string) =>
  model.deleteMany({ course: courseId });
