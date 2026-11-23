import type { Express, Request, Response } from "express";
import UsersDao from "./dao.ts";
import type { Database } from "../Database/index.ts";

export default function UserRoutes(app: Express, db: Database) {
  const dao = UsersDao(db);

  const signin = (req: Request, res: Response) => {
    const { username, password } = req.body;
    const currentUser = dao.findUserByCredentials(username, password);
    if (currentUser) {
      req.session["currentUser"] = currentUser;
      res.json(currentUser);
    } else {
      res.status(401).json({ message: "Unable to login. Try again later." });
    }
  };

  const signup = (req: Request, res: Response) => {
    const user = dao.findUserByUsername(req.body.username);
    if (user) {
      res.status(400).json({ message: "Username already in use" });
      return;
    }
    const currentUser = dao.createUser({ role: "STUDENT", ...req.body });
    req.session["currentUser"] = currentUser;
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
    req.session.destroy(() => {
      res.sendStatus(200);
    });
  };

  const updateUser = (req: Request, res: Response) => {
    const userId = String(req.params.userId);
    const updated = dao.updateUser(userId, req.body);
    const currentUser = req.session["currentUser"];
    if (currentUser && currentUser._id === userId) {
      req.session["currentUser"] = updated;
    }
    res.json(updated);
  };

  const findAllUsers = (req: Request, res: Response) => {
    res.json(dao.findAllUsers());
  };

  const findUserById = (req: Request, res: Response) => {
    const user = dao.findUserById(String(req.params.userId));
    if (!user) {
      res.sendStatus(404);
      return;
    }
    res.json(user);
  };

  app.post("/api/users/signin", signin);
  app.post("/api/users/signup", signup);
  app.post("/api/users/signout", signout);
  app.get("/api/users/profile", profile);
  app.get("/api/users", findAllUsers);
  app.get("/api/users/:userId", findUserById);
  app.put("/api/users/:userId", updateUser);
}
