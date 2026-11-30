"use client";

import { authClient } from "@deeds/auth/client";
import { Button, Card, Logo, TextInput } from "@deeds/ui";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { api } from "@/lib/api";
import styles from "./dashboard.module.css";

type Project = { id: string; name: string; created_at: string };
type APIKey = { id: string; name: string; prefix: string; created_at: string; last_used_at: string | null; revoked_at: string | null };

export function Dashboard({ userName }: { userName: string }) {
  const router = useRouter();
  const { data: activeOrg, isPending } = authClient.useActiveOrganization();

  async function signOut() {
    await authClient.signOut();
    router.push("/sign-in");
  }

  return (
    <main className={styles.page}>
      <header className={styles.topbar}>
        <div className={styles.brand}>
          <Logo width={32} height={35} aria-hidden />
          <span>{activeOrg?.name ?? "Deeds"}</span>
        </div>
        <div className={styles.brand}>
          <span className="muted-text">{userName}</span>
          {activeOrg && (
            <Button variant="secondary" onClick={() => authClient.organization.setActive({ organizationId: null })}>
              Switch organisation
            </Button>
          )}
          <Button variant="secondary" onClick={signOut}>Sign out</Button>
        </div>
      </header>

      {isPending ? (
        <p className="muted-text" role="status">Loading…</p>
      ) : activeOrg ? (
        <Projects key={activeOrg.id} />
      ) : (
        <OrganizationSetup />
      )}
    </main>
  );
}

function OrganizationSetup() {
  const { data: orgs } = authClient.useListOrganizations();
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function create(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const name = String(new FormData(event.currentTarget).get("name")).trim();
    const slug = `${name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "org"}-${crypto.randomUUID().slice(0, 6)}`;
    setPending(true);
    setError("");
    const { error } = await authClient.organization.create({ name, slug });
    setPending(false);
    if (error) setError(error.message ?? "Could not create the organisation.");
  }

  return (
    <div className={styles.stack}>
      <h1 className={styles.title}>Choose an organisation</h1>
      {orgs && orgs.length > 0 && (
        <Card>
          <ul className={styles.list}>
            {orgs.map((org) => (
              <li key={org.id}>
                <span>{org.name}</span>
                <Button variant="secondary" onClick={() => authClient.organization.setActive({ organizationId: org.id })}>
                  Open
                </Button>
              </li>
            ))}
          </ul>
        </Card>
      )}
      <Card>
        <form className={styles.row} onSubmit={create}>
          <div className={styles["field-grow"]}>
            <TextInput label="New organisation name" name="name" placeholder="Acme Microfinance" maxLength={100} required />
          </div>
          <Button type="submit" disabled={pending}>{pending ? "Creating…" : "Create organisation"}</Button>
        </form>
        {error && <p className="error-text" role="alert">{error}</p>}
      </Card>
    </div>
  );
}

function Projects() {
  const [projects, setProjects] = useState<Project[] | null>(null);
  const [openId, setOpenId] = useState<string | null>(null);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      setProjects((await api<{ data: Project[] }>("/projects")).data);
    } catch (e) {
      setError((e as Error).message);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function create(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    setError("");
    try {
      const project = await api<Project>("/projects", {
        method: "POST",
        body: JSON.stringify({ name: new FormData(form).get("name") }),
      });
      form.reset();
      setOpenId(project.id);
      await load();
    } catch (e) {
      setError((e as Error).message);
    }
  }

  return (
    <div className={styles.stack}>
      <h1 className={styles.title}>Projects</h1>
      <Card>
        <form className={styles.row} onSubmit={create}>
          <div className={styles["field-grow"]}>
            <TextInput label="New project name" name="name" placeholder="Loan onboarding" maxLength={100} required />
          </div>
          <Button type="submit">Create project</Button>
        </form>
        {error && <p className="error-text" role="alert">{error}</p>}
      </Card>

      {projects === null ? (
        <p className="muted-text" role="status">Loading projects…</p>
      ) : projects.length === 0 ? (
        <p className="muted-text">No projects yet. Create one to get an API key.</p>
      ) : (
        projects.map((project) => (
          <Card key={project.id}>
            <div className={styles.topbar}>
              <h2>{project.name}</h2>
              <Button
                variant="secondary"
                aria-expanded={openId === project.id}
                onClick={() => setOpenId(openId === project.id ? null : project.id)}
              >
                {openId === project.id ? "Hide API keys" : "API keys"}
              </Button>
            </div>
            {openId === project.id && <APIKeys projectId={project.id} />}
          </Card>
        ))
      )}
    </div>
  );
}

function APIKeys({ projectId }: { projectId: string }) {
  const [keys, setKeys] = useState<APIKey[] | null>(null);
  const [secret, setSecret] = useState("");
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      setKeys((await api<{ data: APIKey[] }>(`/projects/${projectId}/api-keys`)).data);
    } catch (e) {
      setError((e as Error).message);
    }
  }, [projectId]);

  useEffect(() => {
    load();
  }, [load]);

  async function create(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    setError("");
    try {
      const created = await api<{ key: string }>(`/projects/${projectId}/api-keys`, {
        method: "POST",
        body: JSON.stringify({ name: new FormData(form).get("name") }),
      });
      form.reset();
      setSecret(created.key);
      await load();
    } catch (e) {
      setError((e as Error).message);
    }
  }

  async function revoke(id: string) {
    setError("");
    try {
      await api(`/api-keys/${id}`, { method: "DELETE" });
      await load();
    } catch (e) {
      setError((e as Error).message);
    }
  }

  return (
    <div className={styles.stack} style={{ marginTop: "var(--space-md)" }}>
      {secret && (
        <div className={styles.secret} role="status">
          <p className="muted-text">Copy this key now. You will not see it again.</p>
          <p className={styles.mono}>{secret}</p>
          <Button variant="secondary" onClick={() => navigator.clipboard.writeText(secret)}>Copy key</Button>
        </div>
      )}
      <form className={styles.row} onSubmit={create}>
        <div className={styles["field-grow"]}>
          <TextInput label="New key name" name="name" placeholder="Production server" maxLength={100} required />
        </div>
        <Button type="submit">Create API key</Button>
      </form>
      {error && <p className="error-text" role="alert">{error}</p>}
      {keys && keys.length > 0 && (
        <ul className={styles.list}>
          {keys.map((key) => (
            <li key={key.id}>
              <span>
                {key.name} <span className={styles.mono}>{key.prefix}…</span>
              </span>
              {key.revoked_at ? (
                <span className="muted-text">Revoked</span>
              ) : (
                <Button variant="secondary" onClick={() => revoke(key.id)}>Revoke</Button>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
