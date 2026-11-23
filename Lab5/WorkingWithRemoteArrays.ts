import type { Express } from "express";

type Todo = {
  id: number;
  title: string;
  description?: string;
  completed: boolean;
};

let todos: Todo[] = [
  { id: 1, title: "Task 1", completed: false },
  { id: 2, title: "Task 2", completed: true },
  { id: 3, title: "Task 3", completed: false },
  { id: 4, title: "Task 4", completed: true },
];

export default function WorkingWithRemoteArrays(app: Express) {
  // GET /lab5/todos and GET /lab5/todos?completed=true
  app.get("/lab5/todos", (req, res) => {
    const { completed } = req.query;
    if (completed !== undefined) {
      const completedBool = completed === "true";
      res.json(todos.filter((t) => t.completed === completedBool));
      return;
    }
    res.json(todos);
  });

  // Must come before /lab5/todos/:id
  app.get("/lab5/todos/create", (req, res) => {
    const newTodo: Todo = {
      id: new Date().getTime(),
      title: "New Task",
      completed: false,
    };
    todos.push(newTodo);
    res.json(todos);
  });

  app.get("/lab5/todos/:id", (req, res) => {
    const todo = todos.find((t) => t.id === parseInt(req.params.id));
    if (!todo) {
      res.status(404).json({ message: `Todo with ID ${req.params.id} not found` });
      return;
    }
    res.json(todo);
  });

  app.get("/lab5/todos/:id/delete", (req, res) => {
    todos = todos.filter((t) => t.id !== parseInt(req.params.id));
    res.json(todos);
  });

  app.get("/lab5/todos/:id/title/:title", (req, res) => {
    const todo = todos.find((t) => t.id === parseInt(req.params.id));
    if (todo) todo.title = req.params.title;
    res.json(todos);
  });

  // On your own
  app.get("/lab5/todos/:id/completed/:completed", (req, res) => {
    const todo = todos.find((t) => t.id === parseInt(req.params.id));
    if (todo) todo.completed = req.params.completed === "true";
    res.json(todos);
  });

  app.get("/lab5/todos/:id/description/:description", (req, res) => {
    const todo = todos.find((t) => t.id === parseInt(req.params.id));
    if (todo) todo.description = req.params.description;
    res.json(todos);
  });

  // JSON in the HTTP body (§5.2.6)
  app.post("/lab5/todos", (req, res) => {
    const newTodo: Todo = { ...req.body, id: new Date().getTime() };
    todos.push(newTodo);
    res.json(newTodo);
  });

  app.delete("/lab5/todos/:id", (req, res) => {
    const id = parseInt(req.params.id);
    if (!todos.some((t) => t.id === id)) {
      res.status(404).json({ message: `Unable to delete Todo with ID ${id}` });
      return;
    }
    todos = todos.filter((t) => t.id !== id);
    res.sendStatus(200);
  });

  app.put("/lab5/todos/:id", (req, res) => {
    const id = parseInt(req.params.id);
    if (!todos.some((t) => t.id === id)) {
      res.status(404).json({ message: `Unable to update Todo with ID ${id}` });
      return;
    }
    const { editing, ...updates } = req.body;
    todos = todos.map((t) => (t.id === id ? { ...t, ...updates, id } : t));
    res.sendStatus(200);
  });
}
