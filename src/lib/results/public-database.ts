export type PublicDatabaseConfig =
  | { status: "ready"; connectionString: string }
  | { status: "missing" | "invalid" };

export function getPublicResultsDatabaseConfig(
  value: string | undefined = process.env.DATABASE_URL
): PublicDatabaseConfig {
  const connectionString = value?.trim();
  if (!connectionString) return { status: "missing" };

  try {
    const parsed = new URL(connectionString);
    const validProtocol = parsed.protocol === "postgres:" || parsed.protocol === "postgresql:";
    if (
      !validProtocol ||
      !parsed.hostname ||
      !parsed.username ||
      !parsed.password ||
      !parsed.pathname ||
      parsed.pathname === "/"
    ) {
      return { status: "invalid" };
    }
  } catch {
    return { status: "invalid" };
  }

  return { status: "ready", connectionString };
}
