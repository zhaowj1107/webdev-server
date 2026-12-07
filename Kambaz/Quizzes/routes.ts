import type { Express, Request, Response } from "express";
import * as dao from "./dao.ts";
import {
  availability,
  canShowCorrectAnswers,
  gradeQuiz,
  maxAttempts,
  stripAnswers,
} from "./grading.ts";
import { isEditor, requireEditor, requireSignedIn } from "../auth.ts";

const summary = (quiz: any) => ({
  ...quiz,
  questionCount: (quiz.questions ?? []).length,
  questions: undefined,
});

export default function QuizRoutes(app: Express) {
  // Quiz list: faculty see every quiz, students only published ones plus
  // the score of their last attempt
  app.get("/api/courses/:courseId/quizzes", async (req: Request, res: Response) => {
    const courseId = String(req.params.courseId);
    const currentUser = req.session["currentUser"];
    const quizzes = await dao.findQuizzesForCourse(courseId);
    if (isEditor(currentUser)) {
      res.json(quizzes.map(summary));
      return;
    }
    const published = quizzes.filter((q: any) => q.published);
    if (!currentUser) {
      res.json(published.map((q) => summary(stripAnswers(q))));
      return;
    }
    const { byQuiz, counts } = await dao.findLastAttemptsForCourse(courseId, currentUser._id);
    res.json(
      published.map((q: any) => {
        const last = byQuiz.get(q._id);
        return {
          ...summary(stripAnswers(q)),
          attemptsUsed: counts.get(q._id) ?? 0,
          lastScore: last ? last.score : null,
          lastTotal: last ? last.totalPoints : null,
        };
      }),
    );
  });

  app.post("/api/courses/:courseId/quizzes", requireEditor, async (req, res) => {
    const quiz = await dao.createQuiz(String(req.params.courseId), req.body ?? {});
    res.json(quiz);
  });

  app.get("/api/quizzes/:quizId", async (req: Request, res: Response) => {
    const quiz: any = await dao.findQuizById(String(req.params.quizId));
    const currentUser = req.session["currentUser"];
    if (!quiz || (!quiz.published && !isEditor(currentUser))) {
      res.status(404).json({ message: "Quiz not found" });
      return;
    }
    res.json(isEditor(currentUser) ? quiz : stripAnswers(quiz));
  });

  app.put("/api/quizzes/:quizId", requireEditor, async (req, res) => {
    const quiz = await dao.updateQuiz(String(req.params.quizId), req.body ?? {});
    if (!quiz) {
      res.status(404).json({ message: "Quiz not found" });
      return;
    }
    res.json(quiz);
  });

  app.put("/api/quizzes/:quizId/publish", requireEditor, async (req, res) => {
    const published = req.body?.published !== false;
    const quiz = await dao.updateQuiz(String(req.params.quizId), { published });
    res.json(quiz);
  });

  app.post("/api/quizzes/:quizId/copy", requireEditor, async (req, res) => {
    const quiz: any = await dao.findQuizById(String(req.params.quizId));
    const courseId = req.body?.courseId;
    if (!quiz || !courseId) {
      res.status(400).json({ message: "Quiz and target course are required" });
      return;
    }
    const { _id, createdAt, updatedAt, ...rest } = quiz;
    const copy = await dao.createQuiz(courseId, {
      ...rest,
      title: `${quiz.title} (copy)`,
      questions: (quiz.questions ?? []).map((q: any) => ({
        ...q,
        _id: undefined,
        choices: (q.choices ?? []).map((c: any) => ({ ...c, _id: undefined })),
      })),
    });
    res.json(copy);
  });

  app.delete("/api/quizzes/:quizId", requireEditor, async (req, res) => {
    res.json(await dao.deleteQuiz(String(req.params.quizId)));
  });

  // Faculty preview: graded but never stored
  app.post("/api/quizzes/:quizId/preview", requireEditor, async (req, res) => {
    const quiz: any = await dao.findQuizById(String(req.params.quizId));
    if (!quiz) {
      res.status(404).json({ message: "Quiz not found" });
      return;
    }
    const result = gradeQuiz(quiz, req.body?.answers ?? []);
    res.json({ ...result, quiz, showCorrectAnswers: true, preview: true });
  });

  // The current student's attempts: count, limit, and the last attempt
  app.get("/api/quizzes/:quizId/attempts/current", requireSignedIn, async (req, res) => {
    const quiz: any = await dao.findQuizById(String(req.params.quizId));
    if (!quiz) {
      res.status(404).json({ message: "Quiz not found" });
      return;
    }
    const currentUser = req.session["currentUser"];
    const attempts = await dao.findAttempts(quiz._id, currentUser._id);
    const last: any = attempts[attempts.length - 1] ?? null;
    const show = last ? canShowCorrectAnswers(quiz, attempts.length) : false;
    res.json({
      attemptsUsed: attempts.length,
      maxAttempts: maxAttempts(quiz),
      availability: availability(quiz),
      lastAttempt: last,
      history: attempts.map((a: any) => ({
        attempt: a.attempt,
        score: a.score,
        totalPoints: a.totalPoints,
        submittedAt: a.submittedAt,
      })),
      showCorrectAnswers: show,
      quiz: show ? quiz : stripAnswers(quiz),
    });
  });

  // Student submission: checks publish state, dates, access code, attempts
  app.post("/api/quizzes/:quizId/attempts", requireSignedIn, async (req, res) => {
    const quiz: any = await dao.findQuizById(String(req.params.quizId));
    const currentUser = req.session["currentUser"];
    if (!quiz || !quiz.published) {
      res.status(404).json({ message: "Quiz not found" });
      return;
    }
    const state = availability(quiz);
    if (state !== "AVAILABLE") {
      res.status(403).json({ message: state === "CLOSED" ? "This quiz is closed" : "This quiz is not available yet" });
      return;
    }
    if (quiz.accessCode && req.body?.accessCode !== quiz.accessCode) {
      res.status(403).json({ message: "Wrong access code" });
      return;
    }
    const attempts = await dao.findAttempts(quiz._id, currentUser._id);
    if (attempts.length >= maxAttempts(quiz)) {
      res.status(403).json({ message: "No attempts left" });
      return;
    }
    const result = gradeQuiz(quiz, req.body?.answers ?? []);
    const attempt = await dao.createAttempt({
      quiz: quiz._id,
      course: quiz.course,
      user: currentUser._id,
      attempt: attempts.length + 1,
      ...result,
      startedAt: req.body?.startedAt ? new Date(req.body.startedAt) : undefined,
      submittedAt: new Date(),
    });
    res.json(attempt);
  });
}
