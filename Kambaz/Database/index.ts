import courses from "./courses.json" with { type: "json" };
import modules from "./modules.json" with { type: "json" };
import assignments from "./assignments.json" with { type: "json" };
import users from "./users.json" with { type: "json" };
import enrollments from "./enrollments.json" with { type: "json" };

// In-memory database: every DAO reads and replaces these arrays, so changes
// last until the server restarts (MongoDB arrives in Chapter 6).
export type Database = {
  courses: any[];
  modules: any[];
  assignments: any[];
  users: any[];
  enrollments: any[];
};

const db: Database = {
  courses: structuredClone(courses),
  modules: structuredClone(modules),
  assignments: structuredClone(assignments),
  users: structuredClone(users),
  enrollments: structuredClone(enrollments),
};

export default db;
