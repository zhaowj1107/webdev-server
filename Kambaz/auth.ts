import type { NextFunction, Request, Response } from "express";

// Faculty-side roles: they can create and edit course content and quizzes
export const EDITOR_ROLES = ["FACULTY", "ADMIN", "TA"];

export const isEditor = (user: any) => !!user && EDITOR_ROLES.includes(user.role);

export const requireSignedIn = (req: Request, res: Response, next: NextFunction) => {
  if (!req.session["currentUser"]) {
    res.status(401).json({ message: "Please sign in" });
    return;
  }
  next();
};

export const requireEditor = (req: Request, res: Response, next: NextFunction) => {
  const currentUser = req.session["currentUser"];
  if (!currentUser) {
    res.status(401).json({ message: "Please sign in" });
    return;
  }
  if (!isEditor(currentUser)) {
    res.status(403).json({ message: "Only faculty can do this" });
    return;
  }
  next();
};
