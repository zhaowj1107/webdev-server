import type { Express } from "express";

export default function QueryParameters(app: Express) {
  app.get("/lab5/calculator", (req, res) => {
    const { a, b, operation } = req.query;
    const x = parseFloat(String(a));
    const y = parseFloat(String(b));
    let result: number | string = "";
    switch (operation) {
      case "add":
        result = x + y;
        break;
      case "subtract":
        result = x - y;
        break;
      // On your own
      case "multiply":
        result = x * y;
        break;
      case "divide":
        result = x / y;
        break;
      default:
        result = "Invalid operation";
    }
    res.send(result.toString());
  });
}
