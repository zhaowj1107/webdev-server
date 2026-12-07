// npm run seed           -> fill empty collections from Kambaz/Database/*.json
// npm run seed -- --reset -> delete everything and re-import
import "dotenv/config";
import mongoose from "mongoose";
import { seedIfEmpty } from "./Kambaz/Database/seed.ts";

const CONNECTION_STRING =
  process.env.DATABASE_CONNECTION_STRING || "mongodb://127.0.0.1:27017/kambaz";
await mongoose.connect(CONNECTION_STRING);
console.log(`Connected to "${mongoose.connection.name}"`);
await seedIfEmpty(process.argv.includes("--reset"));
await mongoose.disconnect();
console.log("Done");
