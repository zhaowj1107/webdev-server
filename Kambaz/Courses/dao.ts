import { v4 as uuidv4 } from "uuid";
import type { Database } from "../Database/index.ts";

export default function CoursesDao(db: Database) {
  const findAllCourses = () => db.courses;
  const findCourseById = (courseId: string) =>
    db.courses.find((course) => course._id === courseId);
  const findCoursesForEnrolledUser = (userId: string) =>
    db.courses.filter((course) =>
      db.enrollments.some(
        (enrollment) =>
          enrollment.user === userId && enrollment.course === course._id,
      ),
    );
  const createCourse = (course: any) => {
    const newCourse = { ...course, _id: uuidv4() };
    db.courses = [...db.courses, newCourse];
    return newCourse;
  };
  const deleteCourse = (courseId: string) => {
    db.courses = db.courses.filter((course) => course._id !== courseId);
    db.enrollments = db.enrollments.filter(
      (enrollment) => enrollment.course !== courseId,
    );
  };
  const updateCourse = (courseId: string, courseUpdates: any) => {
    const course = findCourseById(courseId);
    if (!course) return undefined;
    Object.assign(course, courseUpdates, { _id: courseId });
    return course;
  };
  return {
    findAllCourses,
    findCourseById,
    findCoursesForEnrolledUser,
    createCourse,
    deleteCourse,
    updateCourse,
  };
}
