import type { Express, Request, Response } from "express";
import * as dao from "./dao.ts";
import * as enrollmentsDao from "../Enrollments/dao.ts";

export default function UserRoutes(app: Express) {
  const signin = async (req: Request, res: Response) => {
    const { username, password } = req.body ?? {};
    const currentUser = await dao.findUserByCredentials(username, password);
    if (!currentUser) {
      res.status(401).json({ message: "Unable to login. Try again later." });
      return;
    }
    req.session["currentUser"] = currentUser.toJSON();
    res.json(currentUser);
  };

  const signup = async (req: Request, res: Response) => {
    const { username, password } = req.body ?? {};
    if (!username || !password) {
      res.status(400).json({ message: "Username and password are required" });
      return;
    }
    if (await dao.findUserByUsername(username)) {
      res.status(400).json({ message: "Username already in use" });
      return;
    }
    const role = req.body.role === "FACULTY" ? "FACULTY" : "STUDENT";
    const currentUser = await dao.createUser({ ...req.body, role });
    req.session["currentUser"] = currentUser.toJSON();
    res.json(currentUser);
  };

  const profile = (req: Request, res: Response) => {
    const currentUser = req.session["currentUser"];
    if (!currentUser) {
      res.sendStatus(401);
      return;
    }
    res.json(currentUser);
  };

  const signout = (req: Request, res: Response) => {
    req.session.destroy(() => res.sendStatus(200));
  };

  // GET /api/users, /api/users?role=STUDENT, /api/users?name=ma
  const findUsers = async (req: Request, res: Response) => {
    const role = typeof req.query.role === "string" ? req.query.role : undefined;
    const name = typeof req.query.name === "string" ? req.query.name : undefined;
    res.json(await dao.findUsers({ role, name }));
  };

  const findUserById = async (req: Request, res: Response) => {
    const user = await dao.findUserById(String(req.params.userId));
    if (!user) {
      res.sendStatus(404);
      return;
    }
    res.json(user);
  };

  const createUser = async (req: Request, res: Response) => {
    const { username } = req.body ?? {};
    if (!username || !req.body.password) {
      res.status(400).json({ message: "Username and password are required" });
      return;
    }
    if (await dao.findUserByUsername(username)) {
      res.status(400).json({ message: "Username already in use" });
      return;
    }
    res.json(await dao.createUser(req.body));
  };

  const updateUser = async (req: Request, res: Response) => {
    const userId = String(req.params.userId);
    await dao.updateUser(userId, req.body ?? {});
    const updated = await dao.findUserById(userId);
    if (!updated) {
      res.sendStatus(404);
      return;
    }
    const currentUser = req.session["currentUser"];
    if (currentUser && currentUser._id === userId) {
      req.session["currentUser"] = updated.toJSON();
    }
    res.json(updated);
  };

  const deleteUser = async (req: Request, res: Response) => {
    const userId = String(req.params.userId);
    await enrollmentsDao.unenrollUserFromAllCourses(userId);
    const status = await dao.deleteUser(userId);
    res.json(status);
  };

  app.post("/api/users/signin", signin);
  app.post("/api/users/signup", signup);
  app.post("/api/users/signout", signout);
  app.get("/api/users/profile", profile);
  app.get("/api/users", findUsers);
  app.post("/api/users", createUser);
  app.get("/api/users/:userId", findUserById);
  app.put("/api/users/:userId", updateUser);
  app.delete("/api/users/:userId", deleteUser);
}
