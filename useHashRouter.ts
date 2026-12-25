"use client";

/**
 * NOVA·12 — client-side hash router.
 * Deep-linkable views via URL hash, e.g. #/subjects/models/physics.
 * Keeps an internal back-stack so in-app "Back" mirrors browser back.
 */

import { useCallback, useEffect, useRef, useState } from "react";
import type { BranchId } from "./data";

export type Route =
  | { view: "home" }
  | { view: "branch"; branch: BranchId }
  | { view: "subject"; branch: BranchId; subject: string }
  | { view: "timer" }
  | { view: "stats" }
  | { view: "about" };

const VALID_BRANCHES: BranchId[] = ["models", "pyqs"];

export function parseHash(hash: string): Route {
  const clean = hash.replace(/^#\/?/, "").replace(/\/+$/, "");
  const parts = clean.split("/").filter(Boolean);
  if (parts.length === 0) return { view: "home" };

  const [head, second, third] = parts;
  const isBranch = (v: string | undefined): v is BranchId =>
    !!v && (VALID_BRANCHES as string[]).includes(v);

  if (head === "subjects" && isBranch(second) && third) {
    return { view: "subject", branch: second, subject: third };
  }
  if (isBranch(head) && !second) {
    return { view: "branch", branch: head };
  }
  if (head === "timer" && !second) return { view: "timer" };
  if (head === "stats" && !second) return { view: "stats" };
  if (head === "about" && !second) return { view: "about" };
  return { view: "home" };
}

export function routeToHash(route: Route): string {
  switch (route.view) {
    case "home":
      return "#/";
    case "branch":
      return `#/${route.branch}`;
    case "subject":
      return `#/subjects/${route.branch}/${route.subject}`;
    case "timer":
      return "#/timer";
    case "stats":
      return "#/stats";
    case "about":
      return "#/about";
  }
}

function routeKey(route: Route): string {
  return routeToHash(route);
}

const isBrowser = typeof window !== "undefined";

export interface HashRouter {
  route: Route;
  navigate: (route: Route) => void;
  back: () => void;
  canGoBack: boolean;
}

export function useHashRouter(): HashRouter {
  const initial: Route = isBrowser ? parseHash(window.location.hash) : { view: "home" };
  const [route, setRouteState] = useState<Route>(initial);
  const routeRef = useRef<Route>(initial);
  const backStack = useRef<Route[]>([]);
  const intent = useRef<"push" | "pop" | null>(null);
  const [canGoBack, setCanGoBack] = useState(false);

  const commit = useCallback((next: Route) => {
    routeRef.current = next;
    setRouteState(next);
  }, []);

  const handleHashChange = useCallback(() => {
    const planned = intent.current;
    intent.current = null;
    const next = parseHash(window.location.hash);
    const prev = routeRef.current;
    if (routeKey(prev) === routeKey(next)) return;

    if (planned !== "pop") {
      // Forward navigation (in-app or browser forward): remember where we came from.
      // A browser Back press lands on the stack top, so pop it instead.
      const top = backStack.current[backStack.current.length - 1];
      if (top && routeKey(top) === routeKey(next)) {
        backStack.current.pop();
      } else {
        backStack.current.push(prev);
      }
    }
    setCanGoBack(backStack.current.length > 0);
    commit(next);
  }, [commit]);

  useEffect(() => {
    if (!isBrowser) return;
    if (window.location.hash === "" || window.location.hash === "#") {
      window.history.replaceState(null, "", "#/");
    }
    window.addEventListener("hashchange", handleHashChange);
    return () => window.removeEventListener("hashchange", handleHashChange);
  }, [handleHashChange]);

  const navigate = useCallback(
    (next: Route) => {
      if (!isBrowser) return;
      const target = routeToHash(next);
      if (window.location.hash === target) {
        commit(next);
        return;
      }
      intent.current = "push";
      window.location.hash = target; // hashchange handler records prev on the stack
    },
    [commit]
  );

  const back = useCallback(() => {
    if (!isBrowser) return;
    const destination = backStack.current.pop() ?? { view: "home" as const };
    setCanGoBack(backStack.current.length > 0);
    const hash = routeToHash(destination);
    if (window.location.hash === hash) {
      commit(destination);
    } else {
      intent.current = "pop";
      window.location.hash = hash;
    }
  }, [commit]);

  return { route, navigate, back, canGoBack };
}
