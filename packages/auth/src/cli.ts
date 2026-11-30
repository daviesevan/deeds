// Entry for the Better Auth CLI (`auth migrate --config`), which needs an `auth` export.
import { createAuth } from "./auth";

export const auth = createAuth(process.env.WEB_URL ?? "http://localhost:3000");
