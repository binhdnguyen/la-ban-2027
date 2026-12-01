import "server-only";

export type CommentsEnv = {
  databaseUrl: string;
  rateLimitSecret: string;
  adminPassword: string;
  adminSessionSecret: string;
};

function requiredEnvironmentVariable(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Comments configuration error: missing ${name}.`);
  }

  return value;
}

export function getCommentsEnv(): CommentsEnv {
  return {
    databaseUrl: requiredEnvironmentVariable("DATABASE_URL"),
    rateLimitSecret: requiredEnvironmentVariable("COMMENTS_RATE_LIMIT_SECRET"),
    adminPassword: requiredEnvironmentVariable("COMMENTS_ADMIN_PASSWORD"),
    adminSessionSecret: requiredEnvironmentVariable("COMMENTS_ADMIN_SESSION_SECRET"),
  };
}
