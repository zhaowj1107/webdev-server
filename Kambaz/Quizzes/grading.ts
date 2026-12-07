// Grades a set of answers against the quiz's questions (server side, so
// students never receive the correct answers before submitting)
export type SubmittedAnswer = { question: string; answer: unknown };

const normalize = (text: unknown) =>
  String(text ?? "").trim().replace(/\s+/g, " ").toLowerCase();

export function gradeQuiz(quiz: any, submitted: SubmittedAnswer[]) {
  const byQuestion = new Map(submitted.map((a) => [a.question, a.answer]));
  let score = 0;
  let totalPoints = 0;
  const answers = (quiz.questions ?? []).map((q: any) => {
    const answer = byQuestion.has(q._id) ? byQuestion.get(q._id) : null;
    const points = Number(q.points) || 0;
    totalPoints += points;
    let correct = false;
    if (q.type === "MULTIPLE_CHOICE") {
      const choice = (q.choices ?? []).find((c: any) => c._id === answer);
      correct = !!choice?.correct;
    } else if (q.type === "TRUE_FALSE") {
      const value = answer === true || answer === "true";
      correct = answer !== null && answer !== undefined && value === !!q.correctAnswer;
    } else if (q.type === "FILL_IN_BLANK") {
      const given = normalize(answer);
      correct = given !== "" && (q.blanks ?? []).some((b: string) => normalize(b) === given);
    }
    if (correct) score += points;
    return { question: q._id, answer, correct, points: correct ? points : 0 };
  });
  return { answers, score, totalPoints };
}

export const maxAttempts = (quiz: any) =>
  quiz.multipleAttempts ? Math.max(1, Number(quiz.howManyAttempts) || 1) : 1;

export function availability(quiz: any, now = new Date()) {
  if (quiz.untilDate && now > new Date(quiz.untilDate)) return "CLOSED";
  if (quiz.availableDate && now < new Date(quiz.availableDate)) return "NOT_YET";
  return "AVAILABLE";
}

// Should a student see the correct answers of their last attempt?
export function canShowCorrectAnswers(quiz: any, attemptsUsed: number, now = new Date()) {
  switch (quiz.showCorrectAnswers) {
    case "NEVER":
      return false;
    case "AFTER_LAST_ATTEMPT":
      return attemptsUsed >= maxAttempts(quiz);
    case "AFTER_DUE_DATE":
      return !!quiz.dueDate && now > new Date(quiz.dueDate);
    default:
      return true;
  }
}

// Removes everything that would reveal the answers
export function stripAnswers(quiz: any) {
  return {
    ...quiz,
    accessCode: quiz.accessCode ? "required" : "",
    questions: (quiz.questions ?? []).map((q: any) => ({
      _id: q._id,
      type: q.type,
      title: q.title,
      points: q.points,
      question: q.question,
      choices: (q.choices ?? []).map((c: any) => ({ _id: c._id, text: c.text })),
    })),
  };
}
