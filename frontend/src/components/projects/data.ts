"use client";

import { createListStore } from "@/lib/createListStore";

export type Project = {
  name: string;
  startDate: string;
  createdAt: string;
  active: boolean;
  description?: string;
};

export const INITIAL_PROJECTS: Project[] = [
  { name: "dhaka", startDate: "05/04/2026", createdAt: "05/04/2026", active: true },
  { name: "QURBANI", startDate: "28/04/2026", createdAt: "28/04/2026", active: true },
];

const projectsStore = createListStore<Project>(INITIAL_PROJECTS);
export const ProjectsProvider = projectsStore.Provider;
export const useProjectsStore = projectsStore.useListStore;
