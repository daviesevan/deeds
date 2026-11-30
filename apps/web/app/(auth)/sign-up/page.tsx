"use client";

import { authClient } from "@deeds/auth/client";
import { Button, Logo, TextInput } from "@deeds/ui";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import styles from "../auth.module.css";

export default function SignUpPage() {
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const [sentTo, setSentTo] = useState("");

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const email = String(form.get("email"));
    setPending(true);
    setError("");
    const { error } = await authClient.signUp.email({
      name: String(form.get("name")),
      email,
      password: String(form.get("password")),
      callbackURL: "/dashboard",
    });
    setPending(false);
    if (error) {
      setError(error.message ?? "Could not create your account.");
      return;
    }
    setSentTo(email);
  }

  return (
    <main className={styles.page}>
      <div className={styles.panel}>
        <Logo width={40} height={44} aria-hidden />
        {sentTo ? (
          <>
            <h1 className={styles.title}>Check your email</h1>
            <p className="muted-text" role="status">
              We sent a verification link to {sentTo}. Open it to finish signing up.
            </p>
          </>
        ) : (
          <>
            <h1 className={styles.title}>Create your account</h1>
            <form className={styles.form} onSubmit={onSubmit}>
              <TextInput label="Full name" name="name" autoComplete="name" required />
              <TextInput label="Work email" name="email" type="email" autoComplete="email" required />
              <TextInput label="Password" name="password" type="password" autoComplete="new-password" minLength={8} required />
              {error && <p className="error-text" role="alert">{error}</p>}
              <Button type="submit" disabled={pending}>{pending ? "Creating account…" : "Create account"}</Button>
            </form>
            <p className="muted-text">
              Already have an account? <Link href="/sign-in">Sign in</Link>
            </p>
          </>
        )}
      </div>
    </main>
  );
}
