import { createAuth } from "@deeds/auth";

export const auth = createAuth(process.env.WEB_URL ?? "http://localhost:3000");
