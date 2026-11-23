import { v4 as uuidv4 } from "uuid";
import type { Database } from "../Database/index.ts";

export default function AssignmentsDao(db: Database) {
  const findAssignmentsForCourse = (courseId: string) =>
    db.assignments.filter((assignment) => assignment.course === courseId);
  const findAssignmentById = (assignmentId: string) =>
    db.assignments.find((assignment) => assignment._id === assignmentId);
  const createAssignment = (assignment: any) => {
    const newAssignment = { ...assignment, _id: uuidv4() };
    db.assignments = [...db.assignments, newAssignment];
    return newAssignment;
  };
  const updateAssignment = (assignmentId: string, updates: any) => {
    const assignment = findAssignmentById(assignmentId);
    if (!assignment) return undefined;
    Object.assign(assignment, updates, { _id: assignmentId });
    return assignment;
  };
  const deleteAssignment = (assignmentId: string) => {
    db.assignments = db.assignments.filter((a) => a._id !== assignmentId);
  };
  return {
    findAssignmentsForCourse,
    findAssignmentById,
    createAssignment,
    updateAssignment,
    deleteAssignment,
  };
}
