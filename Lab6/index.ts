import type { Express, Request, Response } from "express";
import mongoose from "mongoose";
import model from "./model.ts";

const STATES = ["disconnected", "connected", "connecting", "disconnecting"];

export default function Lab6(app: Express) {
  // §6.2.2: report whether Mongoose is connected and the env var is set
  app.get("/lab6/status", (req: Request, res: Response) => {
    const configured = Boolean(process.env.DATABASE_CONNECTION_STRING);
    const readyState = mongoose.connection.readyState as number;
    const connected = readyState === 1;
    res.json({
      status: "ok",
      mongo: connected,
      connected,
      readyState,
      state: STATES[readyState] ?? "unknown",
      database: connected ? mongoose.connection.name : null,
      host: connected ? mongoose.connection.host : null,
      DATABASE_CONNECTION_STRING: configured ? "set" : "not set",
      ...(configured
        ? {}
        : {
            note: "DATABASE_CONNECTION_STRING not set; falling back to mongodb://127.0.0.1:27017/kambaz",
          }),
    });
  });

  // §6.2.5 todos CRUD with Mongoose
  app.get("/lab6/todos", async (req: Request, res: Response) => {
    const { completed } = req.query;
    const filter =
      completed === undefined ? {} : { completed: completed === "true" };
    const todos = await model.find(filter).sort({ createdAt: 1 });
    res.json(todos);
  });

  app.get("/lab6/todos/:id", async (req: Request, res: Response) => {
    const todo = await model.findById(String(req.params.id));
    if (!todo) {
      res.status(404).json({ message: `Todo ${req.params.id} not found` });
      return;
    }
    res.json(todo);
  });

  app.post("/lab6/todos", async (req: Request, res: Response) => {
    const { _id, id, ...todo } = req.body ?? {};
    if (!todo.title) {
      res.status(400).json({ message: "title is required" });
      return;
    }
    const created = await model.create(todo);
    res.json(created);
  });

  app.put("/lab6/todos/:id", async (req: Request, res: Response) => {
    const { _id, id, ...updates } = req.body ?? {};
    const updated = await model.findByIdAndUpdate(
      String(req.params.id),
      { $set: updates },
      { new: true },
    );
    if (!updated) {
      res.status(404).json({ message: `Unable to update Todo ${req.params.id}` });
      return;
    }
    res.json(updated);
  });

  app.delete("/lab6/todos/:id", async (req: Request, res: Response) => {
    const status = await model.deleteOne({ _id: String(req.params.id) });
    if (status.deletedCount === 0) {
      res.status(404).json({ message: `Unable to delete Todo ${req.params.id}` });
      return;
    }
    res.json(status);
  });
}
