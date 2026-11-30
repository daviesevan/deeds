import { Logo } from "@deeds/ui";
import Link from "next/link";
import styles from "./page.module.css";

export default function Home() {
  return (
    <main className={styles.hero}>
      <Logo width={56} height={61} />
      <h1>Get great things done</h1>
      <p className={styles.subtitle}>A placeholder hero until the real landing page is designed.</p>
      <div className={styles.actions}>
        <Link className="btn btn-primary" href="/sign-up">Get started free</Link>
        <Link className="btn btn-secondary" href="/sign-in">Sign in</Link>
      </div>
    </main>
  );
}
