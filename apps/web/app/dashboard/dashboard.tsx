"use client";

import { authClient } from "@deeds/auth/client";
import { OrganizationSetup } from "./organization-setup";
import { ProjectsView } from "./projects-view";

export function Dashboard() {
  const { data: activeOrg, isPending } = authClient.useActiveOrganization();

  if (isPending) {
    return (
      <div aria-busy="true" aria-label="Loading workspace">
        <div className="skeleton" style={{ height: 44, width: 220, marginBottom: 16 }} />
        <div className="skeleton" style={{ height: 112 }} />
      </div>
    );
  }

  if (!activeOrg) {
    return <OrganizationSetup />;
  }

  return <ProjectsView key={activeOrg.id} orgId={activeOrg.id} />;
}
