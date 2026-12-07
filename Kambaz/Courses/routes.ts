import type { Express, Request, Response } from "express";
import * as dao from "./dao.ts";
import * as enrollmentsDao from "../Enrollments/dao.ts";
import * as modulesDao from "../Modules/dao.ts";
import * as assignmentsDao from "../Assignments/dao.ts";
import * as quizzesDao from "../Quizzes/dao.ts";
import { requireEditor } from "../auth.ts";

export default function CourseRoutes(app: Express) {
  const findAllCourses = async (req: Request, res: Response) => {
    res.json(await dao.findAllCourses());
  };

  const findCourseById = async (req: Request, res: Response) => {
    const course = await dao.findCourseById(String(req.params.courseId));
    if (!course) {
      res.sendStatus(404);
      return;
    }
    res.json(course);
  };

  // GET /api/users/:userId/courses ("current" = signed-in user)
  const findCoursesForEnrolledUser = async (req: Request, res: Response) => {
    let userId = String(req.params.userId);
    if (userId === "current") {
      const currentUser = req.session["currentUser"];
      if (!currentUser) {
        res.sendStatus(401);
        return;
      }
      userId = currentUser._id;
    }
    res.json(await enrollmentsDao.findCoursesForUser(userId));
  };

  // POST /api/courses: create; the signed-in user (if any) is enrolled
  const createCourse = async (req: Request, res: Response) => {
    const newCourse = await dao.createCourse(req.body ?? {});
    const currentUser = req.session["currentUser"];
    if (currentUser) {
      await enrollmentsDao.enrollUserInCourse(currentUser._id, newCourse._id);
    }
    res.json(newCourse);
  };

  // POST /api/users/current/courses: create and enroll (requires sign in)
  const createCourseForCurrentUser = async (req: Request, res: Response) => {
    const currentUser = req.session["currentUser"];
    if (!currentUser) {
      res.sendStatus(401);
      return;
    }
    const newCourse = await dao.createCourse(req.body ?? {});
    await enrollmentsDao.enrollUserInCourse(currentUser._id, newCourse._id);
    res.json(newCourse);
  };

  const deleteCourse = async (req: Request, res: Response) => {
    const courseId = String(req.params.courseId);
    await enrollmentsDao.unenrollAllUsersFromCourse(courseId);
    await modulesDao.deleteModulesForCourse(courseId);
    await assignmentsDao.deleteAssignmentsForCourse(courseId);
    await quizzesDao.deleteQuizzesForCourse(courseId);
    const status = await dao.deleteCourse(courseId);
    res.json(status);
  };

  const updateCourse = async (req: Request, res: Response) => {
    const courseId = String(req.params.courseId);
    await dao.updateCourse(courseId, req.body ?? {});
    const course = await dao.findCourseById(courseId);
    if (!course) {
      res.sendStatus(404);
      return;
    }
    res.json(course);
  };

  app.get("/api/courses", findAllCourses);
  app.post("/api/courses", requireEditor, createCourse);
  app.get("/api/courses/:courseId", findCourseById);
  app.put("/api/courses/:courseId", requireEditor, updateCourse);
  app.delete("/api/courses/:courseId", requireEditor, deleteCourse);
  app.get("/api/users/:userId/courses", findCoursesForEnrolledUser);
  app.post("/api/users/current/courses", requireEditor, createCourseForCurrentUser);
}
