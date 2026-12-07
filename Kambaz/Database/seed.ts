import courses from "./courses.json" with { type: "json" };
import modules from "./modules.json" with { type: "json" };
import assignments from "./assignments.json" with { type: "json" };
import users from "./users.json" with { type: "json" };
import enrollments from "./enrollments.json" with { type: "json" };
import CourseModel from "../Courses/model.ts";
import ModuleModel from "../Modules/model.ts";
import AssignmentModel from "../Assignments/model.ts";
import UserModel from "../Users/model.ts";
import EnrollmentModel from "../Enrollments/model.ts";

const COLLECTIONS = [
  { name: "courses", model: CourseModel, data: courses },
  { name: "modules", model: ModuleModel, data: modules },
  { name: "assignments", model: AssignmentModel, data: assignments },
  { name: "users", model: UserModel, data: users },
  { name: "enrollments", model: EnrollmentModel, data: enrollments },
] as const;

// Same as importing the JSON files with Compass (§6.1.4): only empty
// collections are filled, so existing data is never overwritten.
export async function seedIfEmpty(reset = false) {
  for (const { name, model, data } of COLLECTIONS) {
    const m = model as any;
    if (reset) await m.deleteMany({});
    const count = await m.countDocuments();
    if (count === 0) {
      await m.insertMany(data);
      console.log(`Seeded ${name}: ${data.length} documents`);
    }
  }
}
