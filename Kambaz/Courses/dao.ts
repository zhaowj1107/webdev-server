import { v4 as uuidv4 } from "uuid";
import model from "./model.ts";

export const findAllCourses = () => model.find();
export const findCourseById = (courseId: string) => model.findById(courseId);
export const createCourse = (course: any) => {
  const { _id, ...rest } = course;
  return model.create({ image: "/images/reactjs.jpg", ...rest, _id: uuidv4() });
};
export const deleteCourse = (courseId: string) =>
  model.deleteOne({ _id: courseId });
export const updateCourse = (courseId: string, courseUpdates: any) => {
  const { _id, ...updates } = courseUpdates;
  return model.updateOne({ _id: courseId }, { $set: updates });
};
