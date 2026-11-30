"use client";

import { Badge, Button, TextInput } from "@deeds/ui";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState, type FormEvent } from "react";
import { api } from "@/lib/api";
import styles from "./dashboard.module.css";

export type APIKey = {
  id: string;
  name: string;
  prefix: string;
  created_at: string;
  last_used_at: string | null;
  revoked_at: string | null;
};

export function APIKeysPanel({ orgId, projectId }: { orgId: string; projectId: string }) {
  const queryClient = useQueryClient();
  const [secret, setSecret] = useState("");
  const [copied, setCopied] = useState(false);

  const keysQuery = useQuery({
    queryKey: ["api-keys", orgId, projectId],
    queryFn: async () => (await api<{ data: APIKey[] }>(`/projects/${projectId}/api-keys`)).data,
  });

  const createKey = useMutation({
    mutationFn: (name: string) =>
      api<{ key: string }>(`/projects/${projectId}/api-keys`, {
        method: "POST",
        body: JSON.stringify({ name }),
      }),
    onSuccess: async (created) => {
      setSecret(created.key);
      setCopied(false);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["api-keys", orgId, projectId] }),
        queryClient.invalidateQueries({ queryKey: ["notifications", `web:${orgId}`] }),
      ]);
    },
  });

  const revokeKey = useMutation({
    mutationFn: (id: string) => api(`/api-keys/${id}`, { method: "DELETE" }),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["api-keys", orgId, projectId] }),
        queryClient.invalidateQueries({ queryKey: ["notifications", `web:${orgId}`] }),
      ]);
    },
  });

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const name = String(new FormData(form).get("name")).trim();
    if (!name) return;
    createKey.mutate(name, { onSuccess: () => form.reset() });
  }

  const mutationError = (createKey.error ?? revokeKey.error) as Error | null;

  return (
    <div className={styles.stack} style={{ marginTop: "var(--space-md)" }}>
      {secret && (
        <div className={styles.secret} role="status">
          <p className="muted-text">Copy this key now. Plaintext is never stored and will not be shown again.</p>
          <p className={styles.mono}>{secret}</p>
          <Button
            variant="secondary"
            size="sm"
            onClick={async () => {
              await navigator.clipboard.writeText(secret);
              setCopied(true);
            }}
          >
            {copied ? "Copied" : "Copy key"}
          </Button>
        </div>
      )}

      <form className={styles.row} onSubmit={onSubmit}>
        <div className={styles["field-grow"]}>
          <TextInput label="New key name" name="name" placeholder="Production server" maxLength={100} required />
        </div>
        <Button type="submit" disabled={createKey.isPending}>
          {createKey.isPending ? "Issuing…" : "Create API key"}
        </Button>
      </form>

      {mutationError && (
        <p className="alert-error" role="alert">
          {mutationError.message}
        </p>
      )}

      {keysQuery.isLoading ? (
        <div className="skeleton" style={{ height: 52 }} aria-busy="true" aria-label="Loading API keys" />
      ) : keysQuery.isError ? (
        <p className="alert-error" role="alert">
          {(keysQuery.error as Error).message}
        </p>
      ) : keysQuery.data && keysQuery.data.length > 0 ? (
        <ul className={styles.list}>
          {keysQuery.data.map((key) => (
            <li key={key.id}>
              <div className={styles.brand}>
                <span>{key.name}</span>
                <span className={styles.mono}>{key.prefix}…</span>
                {key.revoked_at ? <Badge variant="coral">Revoked</Badge> : <Badge variant="teal">Active</Badge>}
              </div>
              {!key.revoked_at && (
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={revokeKey.isPending}
                  onClick={() => revokeKey.mutate(key.id)}
                >
                  Revoke
                </Button>
              )}
            </li>
          ))}
        </ul>
      ) : (
        <p className="muted-text">No API keys yet for this project.</p>
      )}
    </div>
  );
}
