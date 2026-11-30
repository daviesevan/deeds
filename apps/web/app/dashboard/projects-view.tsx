"use client";

import { Badge, Button, Card, TextInput, useShellStore } from "@deeds/ui";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState, type FormEvent } from "react";
import { api } from "@/lib/api";
import { APIKeysPanel } from "./api-keys-panel";
import styles from "./dashboard.module.css";

type Project = { id: string; name: string; created_at: string };

export function ProjectsView({ orgId }: { orgId: string }) {
  const queryClient = useQueryClient();
  const [openId, setOpenId] = useState<string | null>(null);
  const setBreadcrumbTail = useShellStore((s) => s.setBreadcrumbTail);

  const projectsQuery = useQuery({
    queryKey: ["projects", orgId],
    queryFn: async () => (await api<{ data: Project[] }>("/projects")).data,
  });

  const openProject = projectsQuery.data?.find((p) => p.id === openId) ?? null;

  useEffect(() => {
    setBreadcrumbTail(openProject ? [{ label: openProject.name }] : []);
    return () => setBreadcrumbTail([]);
  }, [openProject, setBreadcrumbTail]);

  const createProject = useMutation({
    mutationFn: (name: string) =>
      api<Project>("/projects", {
        method: "POST",
        body: JSON.stringify({ name }),
      }),
    onSuccess: async (project) => {
      setOpenId(project.id);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["projects", orgId] }),
        queryClient.invalidateQueries({ queryKey: ["notifications", `web:${orgId}`] }),
      ]);
    },
  });

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const name = String(new FormData(form).get("name")).trim();
    if (!name) return;
    createProject.mutate(name, { onSuccess: () => form.reset() });
  }

  return (
    <div className={styles.stack}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Projects</h1>
          <p className="muted-text">
            Scope API keys per environment or workflow — for example sandbox vs loan onboarding.
          </p>
        </div>
        {projectsQuery.data && (
          <Badge variant="neutral">
            {projectsQuery.data.length} {projectsQuery.data.length === 1 ? "project" : "projects"}
          </Badge>
        )}
      </div>

      <Card>
        <form className={styles.row} onSubmit={onSubmit}>
          <div className={styles["field-grow"]}>
            <TextInput label="New project name" name="name" placeholder="Loan onboarding" maxLength={100} required />
          </div>
          <Button type="submit" disabled={createProject.isPending}>
            {createProject.isPending ? "Creating…" : "Create project"}
          </Button>
        </form>
        {createProject.isError && (
          <p className="alert-error" role="alert" style={{ marginTop: "var(--space-sm)" }}>
            {(createProject.error as Error).message}
          </p>
        )}
      </Card>

      {projectsQuery.isLoading ? (
        <div className={styles.stack} aria-busy="true" aria-label="Loading projects">
          <div className="skeleton" style={{ height: 84 }} />
          <div className="skeleton" style={{ height: 84 }} />
        </div>
      ) : projectsQuery.isError ? (
        <Card>
          <p className="alert-error" role="alert">
            {(projectsQuery.error as Error).message}
          </p>
          <div style={{ marginTop: "var(--space-sm)" }}>
            <Button variant="secondary" size="sm" onClick={() => projectsQuery.refetch()}>
              Retry
            </Button>
          </div>
        </Card>
      ) : !projectsQuery.data || projectsQuery.data.length === 0 ? (
        <Card>
          <h2>No projects yet</h2>
          <p className="muted-text" style={{ marginTop: 4 }}>
            Create your first project above to issue a project-scoped <code>dk_…</code> API key.
          </p>
        </Card>
      ) : (
        projectsQuery.data.map((project) => {
          const isOpen = openId === project.id;
          return (
            <Card key={project.id}>
              <div className={styles.topbar}>
                <div>
                  <h2>{project.name}</h2>
                  <p className="muted-text" style={{ fontSize: 13 }}>
                    Created {new Date(project.created_at).toLocaleDateString("en-KE")}
                  </p>
                </div>
                <Button
                  variant="secondary"
                  size="sm"
                  aria-expanded={isOpen}
                  onClick={() => setOpenId(isOpen ? null : project.id)}
                >
                  {isOpen ? "Hide API keys" : "API keys"}
                </Button>
              </div>
              {isOpen && <APIKeysPanel orgId={orgId} projectId={project.id} />}
            </Card>
          );
        })
      )}
    </div>
  );
}
