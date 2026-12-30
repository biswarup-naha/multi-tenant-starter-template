"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useRouter } from "next/navigation";

export function PageClient() {
  const router = useRouter();
  const [teamDisplayName, setTeamDisplayName] = React.useState("");

  function handleCreateTeam(e: React.FormEvent) {
    e.preventDefault();
    const slug = teamDisplayName
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
    if (!slug) return;
    router.push(`/dashboard/${encodeURIComponent(slug)}`);
  }

  return (
    <div className="flex items-center justify-center h-screen w-screen">
      <div className="max-w-xs w-full">
        <h1 className="text-center text-2xl font-semibold">Welcome!</h1>
        <p className="text-center text-gray-500">
          Create a team to get started
        </p>
        <form className="mt-4" onSubmit={handleCreateTeam}>
          <div>
            <Label className="text-sm" htmlFor="team-name">
              Team name
            </Label>
            <Input
              id="team-name"
              placeholder="Team name"
              value={teamDisplayName}
              onChange={(e) => setTeamDisplayName(e.target.value)}
            />
          </div>
          <Button type="submit" className="mt-4 w-full">
            Create team
          </Button>
        </form>
      </div>
    </div>
  );
}
