import type { Express, Request, Response } from "express";
import CoursesDao from "./dao.ts";
import EnrollmentsDao from "../Enrollments/dao.ts";
import type { Database } from "../Database/index.ts";

export default function CourseRoutes(app: Express, db: Database) {
  const dao = CoursesDao(db);
  const enrollmentsDao = EnrollmentsDao(db);

  const findAllCourses = (req: Request, res: Response) => {
    res.json(dao.findAllCourses());
  };

  const findCourseById = (req: Request, res: Response) => {
    const course = dao.findCourseById(String(req.params.courseId));
    if (!course) {
      res.sendStatus(404);
      return;
    }
    res.json(course);
  };

  const findCoursesForEnrolledUser = (req: Request, res: Response) => {
    let userId = String(req.params.userId);
    if (userId === "current") {
      const currentUser = req.session["currentUser"];
      if (!currentUser) {
        res.sendStatus(401);
        return;
      }
      userId = currentUser._id;
    }
    res.json(dao.findCoursesForEnrolledUser(userId));
  };

  const createCourse = (req: Request, res: Response) => {
    const currentUser = req.session["currentUser"];
    if (!currentUser) {
      res.sendStatus(401);
      return;
    }
    const newCourse = dao.createCourse(req.body);
    enrollmentsDao.enrollUserInCourse(currentUser._id, newCourse._id);
    res.json(newCourse);
  };

  const deleteCourse = (req: Request, res: Response) => {
    dao.deleteCourse(String(req.params.courseId));
    res.sendStatus(200);
  };

  const updateCourse = (req: Request, res: Response) => {
    const course = dao.updateCourse(String(req.params.courseId), req.body);
    if (!course) {
      res.sendStatus(404);
      return;
    }
    res.json(course);
  };

  app.get("/api/courses", findAllCourses);
  app.get("/api/courses/:courseId", findCourseById);
  app.get("/api/users/:userId/courses", findCoursesForEnrolledUser);
  app.post("/api/users/current/courses", createCourse);
  app.delete("/api/courses/:courseId", deleteCourse);
  app.put("/api/courses/:courseId", updateCourse);
}
