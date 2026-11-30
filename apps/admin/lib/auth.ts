import { createAuth } from "@deeds/auth";

export const auth = createAuth(process.env.ADMIN_URL ?? "http://localhost:3001");
