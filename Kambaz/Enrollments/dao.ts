import { v4 as uuidv4 } from "uuid";
import type { Database } from "../Database/index.ts";

export default function EnrollmentsDao(db: Database) {
  const isEnrolled = (userId: string, courseId: string) =>
    db.enrollments.some((e) => e.user === userId && e.course === courseId);
  const enrollUserInCourse = (userId: string, courseId: string) => {
    if (isEnrolled(userId, courseId)) return;
    db.enrollments = [
      ...db.enrollments,
      { _id: uuidv4(), user: userId, course: courseId },
    ];
  };
  const unenrollUserFromCourse = (userId: string, courseId: string) => {
    db.enrollments = db.enrollments.filter(
      (e) => !(e.user === userId && e.course === courseId),
    );
  };
  const findUsersForCourse = (courseId: string) =>
    db.users.filter((user) => isEnrolled(user._id, courseId));
  return { enrollUserInCourse, unenrollUserFromCourse, findUsersForCourse };
}
