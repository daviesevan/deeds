import { betterAuth } from "better-auth";
import { admin } from "better-auth/plugins/admin";
import { organization } from "better-auth/plugins/organization";
import { Pool } from "pg";
import { sendEmail } from "./email";

const pool = new Pool({ connectionString: process.env.DATABASE_URL });

// One config, mounted by both apps; baseURL differs so verification links point at the right app.
export function createAuth(baseURL: string) {
  return betterAuth({
    appName: "Deeds",
    baseURL,
    database: pool,
    trustedOrigins: [process.env.WEB_URL, process.env.ADMIN_URL].filter((o): o is string => Boolean(o)),
    emailAndPassword: { enabled: true, requireEmailVerification: true },
    emailVerification: {
      sendOnSignUp: true,
      sendOnSignIn: true,
      autoSignInAfterVerification: true,
      sendVerificationEmail: async ({ user, url }) => {
        await sendEmail(user.email, "Verify your Deeds email", `<p>Confirm your email to finish signing up.</p><p><a href="${url}">Verify email</a></p>`);
      },
    },
    plugins: [organization(), admin()],
  });
}

export type Auth = ReturnType<typeof createAuth>;
export { toNextJsHandler } from "better-auth/next-js";
