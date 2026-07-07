import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";

const migrationsDir = new URL("../infra/migrations", import.meta.url);
const files = (await readdir(migrationsDir)).filter((file) => file.endsWith(".sql")).sort();

for (const file of files) {
  const sql = await readFile(join(migrationsDir.pathname, file), "utf8");
  console.log(`-- ${file}`);
  console.log(sql);
}

console.log("Apply these migrations with your preferred Postgres migration runner, or let docker-compose seed a fresh local database.");
