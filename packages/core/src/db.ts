import postgres from "postgres";

let sqlClient: postgres.Sql | undefined;

export function getDatabaseUrl() {
  return process.env.DATABASE_URL;
}

export function getSql() {
  const databaseUrl = getDatabaseUrl();
  if (!databaseUrl) {
    throw new Error("DATABASE_URL is not configured. Demo mode does not require a database.");
  }

  sqlClient ??= postgres(databaseUrl, {
    max: 5,
    idle_timeout: 30,
    connect_timeout: 10
  });

  return sqlClient;
}

export async function closeSql() {
  if (sqlClient) {
    await sqlClient.end();
    sqlClient = undefined;
  }
}
