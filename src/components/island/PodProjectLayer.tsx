"use client";

import { createContext, useContext, type ReactNode } from "react";

export const PodProjectsOpen = createContext(false);

export function PodProjectLayer({ children }: { children: ReactNode }) {
  const open = useContext(PodProjectsOpen);
  return open ? (
    <g id="pod-projects" role="group" aria-label="Pod Tower projects">
      {children}
    </g>
  ) : <g id="pod-projects" />;
}
