"use client";

import { authClient } from "@deeds/auth/client";
import { Button, Logo, TextInput } from "@deeds/ui";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import styles from "../page.module.css";

export default function StaffSignInPage() {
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
    });
    setPending(false);
    if (error) {
      setError(error.message ?? "Could not sign you in.");
      return;
    }
    router.push("/");
    router.refresh();
  }

  return (
    <main className={styles.narrow}>
      <div className={styles.header}>
        <Logo width={32} height={35} aria-hidden />
        <h1 className={styles.title}>Deeds staff sign in</h1>
      </div>
      <form className={styles.form} onSubmit={onSubmit}>
        <TextInput label="Email" name="email" type="email" autoComplete="email" required />
        <TextInput label="Password" name="password" type="password" autoComplete="current-password" required />
        {error && <p className="error-text" role="alert">{error}</p>}
        <Button type="submit" disabled={pending}>{pending ? "Signing in…" : "Sign in"}</Button>
      </form>
    </main>
  );
}
