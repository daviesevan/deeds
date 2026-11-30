"use client";

import { authClient } from "@deeds/auth/client";
import { Button, Logo, TextInput } from "@deeds/ui";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import styles from "../auth.module.css";

export default function SignInPage() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setPending(true);
    setError("");
    const { error } = await authClient.signIn.email({
      email: String(form.get("email")),
      password: String(form.get("password")),
      callbackURL: "/dashboard",
    });
    setPending(false);
    if (error) {
      setError(
        error.code === "EMAIL_NOT_VERIFIED"
          ? "Verify your email first. We just sent you a new link."
          : (error.message ?? "Could not sign you in."),
      );
      return;
    }
    router.push("/dashboard");
  }

  return (
    <main className={styles.page}>
      <div className={styles.panel}>
        <Logo width={40} height={44} aria-hidden />
        <h1 className={styles.title}>Sign in to Deeds</h1>
        <form className={styles.form} onSubmit={onSubmit}>
          <TextInput label="Email" name="email" type="email" autoComplete="email" required />
          <TextInput label="Password" name="password" type="password" autoComplete="current-password" required />
          {error && <p className="error-text" role="alert">{error}</p>}
          <Button type="submit" disabled={pending}>{pending ? "Signing in…" : "Sign in"}</Button>
        </form>
        <p className="muted-text">
          New to Deeds? <Link href="/sign-up">Create an account</Link>
        </p>
      </div>
    </main>
  );
}
