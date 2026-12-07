import model from "./model.ts";
import "../Courses/model.ts";
import "../Users/model.ts";

export const findCoursesForUser = async (userId: string) => {
  const enrollments = await model.find({ user: userId }).populate("course");
  return enrollments.map((e: any) => e.course).filter(Boolean);
};

export const findUsersForCourse = async (courseId: string) => {
  const enrollments = await model.find({ course: courseId }).populate("user");
  return enrollments.map((e: any) => e.user).filter(Boolean);
};

// Idempotent: enrolling twice keeps one document
export const enrollUserInCourse = (userId: string, courseId: string) =>
  model.updateOne(
    { user: userId, course: courseId },
    {
      $setOnInsert: {
        _id: `${userId}-${courseId}`,
        enrollmentDate: new Date(),
        status: "ENROLLED",
      },
    },
    { upsert: true },
  );

export const unenrollUserFromCourse = (userId: string, courseId: string) =>
  model.deleteMany({ user: userId, course: courseId });

export const unenrollAllUsersFromCourse = (courseId: string) =>
  model.deleteMany({ course: courseId });

export const unenrollUserFromAllCourses = (userId: string) =>
  model.deleteMany({ user: userId });
