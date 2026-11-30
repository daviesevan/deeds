"use client";

import { authClient } from "@deeds/auth/client";
import { Badge, Button, Card, TextInput } from "@deeds/ui";
import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import styles from "./dashboard.module.css";

export function OrganizationSetup({ redirectOnSelect = false }: { redirectOnSelect?: boolean }) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { data: orgs } = authClient.useListOrganizations();
  const { data: activeOrg } = authClient.useActiveOrganization();
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function select(orgId: string) {
    await authClient.organization.setActive({ organizationId: orgId });
    await queryClient.invalidateQueries();
    if (redirectOnSelect) router.push("/dashboard");
  }

  async function create(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const name = String(new FormData(form).get("name")).trim();
    const slug = `${name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "org"}-${crypto.randomUUID().slice(0, 6)}`;
    setPending(true);
    setError("");
    const { data, error } = await authClient.organization.create({ name, slug });
    setPending(false);
    if (error) {
      setError(error.message ?? "Could not create the organisation.");
      return;
    }
    form.reset();
    if (data?.id) {
      await select(data.id);
    }
  }

  return (
    <div className={styles.stack}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>{activeOrg ? "Organisation" : "Choose an organisation"}</h1>
          <p className="muted-text">
            Every project, API key, and audit event is isolated to its organisation inside Kenya.
          </p>
        </div>
      </div>

      {orgs && orgs.length > 0 && (
        <Card>
          <h2 style={{ marginBottom: "var(--space-sm)" }}>Your organisations</h2>
          <ul className={styles.list}>
            {orgs.map((org) => {
              const isCurrent = activeOrg?.id === org.id;
              return (
                <li key={org.id}>
                  <div className={styles.brand}>
                    <span>{org.name}</span>
                    {isCurrent && <Badge variant="teal">Active</Badge>}
                  </div>
                  {!isCurrent && (
                    <Button variant="secondary" size="sm" onClick={() => select(org.id)}>
                      Open workspace
                    </Button>
                  )}
                </li>
              );
            })}
          </ul>
        </Card>
      )}

      <Card>
        <h2 style={{ marginBottom: "var(--space-sm)" }}>Create an organisation</h2>
        <form className={styles.row} onSubmit={create}>
          <div className={styles["field-grow"]}>
            <TextInput
              label="New organisation name"
              name="name"
              placeholder="Acme Microfinance"
              maxLength={100}
              required
            />
          </div>
          <Button type="submit" disabled={pending}>
            {pending ? "Creating…" : "Create organisation"}
          </Button>
        </form>
        {error && (
          <p className="alert-error" role="alert" style={{ marginTop: "var(--space-sm)" }}>
            {error}
          </p>
        )}
      </Card>
    </div>
  );
}
