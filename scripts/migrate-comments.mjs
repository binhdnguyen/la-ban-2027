import { existsSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { neon } from "@neondatabase/serverless";

const scriptDirectory = dirname(fileURLToPath(import.meta.url));
const projectDirectory = resolve(scriptDirectory, "..");
const environmentFile = resolve(projectDirectory, ".env.local");
const migrationFile = resolve(projectDirectory, "db/migrations/001_program_comments.sql");

async function migrate() {
  if (existsSync(environmentFile)) {
    process.loadEnvFile(environmentFile);
  }

  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    throw new Error("DATABASE_URL is required.");
  }

  const statements = readFileSync(migrationFile, "utf8")
    .split("-- statement-breakpoint")
    .map((statement) => statement.trim())
    .filter(Boolean);
  const sql = neon(databaseUrl);

  for (const statement of statements) {
    await sql.query(statement, []);
  }

  console.log(`Migration statements: ${statements.length}`);
  console.log("Migration succeeded.");
}

migrate().catch(() => {
  console.error("Migration failed.");
  process.exitCode = 1;
});
