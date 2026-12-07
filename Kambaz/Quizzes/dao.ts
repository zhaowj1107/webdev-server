import { v4 as uuidv4 } from "uuid";
import model from "./model.ts";
import { AttemptModel } from "./attemptSchema.ts";

const withIds = (quiz: any) => {
  const questions = (quiz.questions ?? []).map((q: any) => ({
    ...q,
    _id: q._id && !String(q._id).startsWith("new-") ? q._id : uuidv4(),
    choices: (q.choices ?? []).map((c: any) => ({
      ...c,
      _id: c._id && !String(c._id).startsWith("new-") ? c._id : uuidv4(),
    })),
  }));
  const points = questions.reduce((sum: number, q: any) => sum + (Number(q.points) || 0), 0);
  return { ...quiz, questions, points };
};

export const findQuizzesForCourse = (courseId: string) =>
  model.find({ course: courseId }).lean();
export const findQuizById = (quizId: string) => model.findById(quizId).lean();

export const createQuiz = (courseId: string, quiz: any = {}) => {
  const { _id, ...rest } = quiz;
  const now = new Date();
  const week = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
  return model.create(
    withIds({
      title: "New Quiz",
      availableDate: now,
      dueDate: week,
      untilDate: week,
      ...rest,
      course: courseId,
      published: false,
      _id: uuidv4(),
    }),
  );
};

export const updateQuiz = (quizId: string, updates: any) => {
  const { _id, course, createdAt, updatedAt, ...rest } = updates;
  const data = rest.questions ? withIds(rest) : rest;
  return model.findByIdAndUpdate(quizId, { $set: data }, { new: true }).lean();
};

export const deleteQuiz = async (quizId: string) => {
  await AttemptModel.deleteMany({ quiz: quizId });
  return model.deleteOne({ _id: quizId });
};

export const deleteQuizzesForCourse = async (courseId: string) => {
  await AttemptModel.deleteMany({ course: courseId });
  return model.deleteMany({ course: courseId });
};

export const findAttempts = (quizId: string, userId: string) =>
  AttemptModel.find({ quiz: quizId, user: userId }).sort({ attempt: 1 }).lean();

export const findLastAttemptsForCourse = async (courseId: string, userId: string) => {
  const attempts = await AttemptModel.find({ course: courseId, user: userId })
    .sort({ attempt: 1 })
    .lean();
  const byQuiz = new Map<string, any>();
  const counts = new Map<string, number>();
  for (const a of attempts) {
    byQuiz.set(a.quiz as string, a);
    counts.set(a.quiz as string, (counts.get(a.quiz as string) ?? 0) + 1);
  }
  return { byQuiz, counts };
};

export const createAttempt = (attempt: any) =>
  AttemptModel.create({ ...attempt, _id: uuidv4() });
