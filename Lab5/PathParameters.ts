import type { Express } from "express";

export default function PathParameters(app: Express) {
  app.get("/lab5/add/:a/:b", (req, res) => {
    const { a, b } = req.params;
    const sum = parseFloat(a) + parseFloat(b);
    res.send(sum.toString());
  });
  app.get("/lab5/subtract/:a/:b", (req, res) => {
    const { a, b } = req.params;
    const difference = parseFloat(a) - parseFloat(b);
    res.send(difference.toString());
  });
  // On your own
  app.get("/lab5/multiply/:a/:b", (req, res) => {
    const { a, b } = req.params;
    const product = parseFloat(a) * parseFloat(b);
    res.send(product.toString());
  });
  app.get("/lab5/divide/:a/:b", (req, res) => {
    const { a, b } = req.params;
    const quotient = parseFloat(a) / parseFloat(b);
    res.send(quotient.toString());
  });
}
