import { RouteEntry, RouteMatch } from "./types";

/**
 * Authoritative registry of real existing routes on the host website.
 * Suggestions only ever point to routes in this registry.
 */
export const ROUTE_REGISTRY: RouteEntry[] = [
  {
    path: "/",
    title: "Home",
    description: "Main landing page and entry point to the host web platform.",
    category: "Core",
  },
  {
    path: "/about",
    title: "About",
    description: "Background story, system architecture, and SIDE B mission.",
    category: "Info",
  },
  {
    path: "/projects",
    title: "Projects",
    description: "Archived experiments, retro computing builds, and prototypes.",
    category: "Catalog",
  },
  {
    path: "/archive",
    title: "Archive",
    description: "Publicly restored records and recovered digital artifacts.",
    category: "Catalog",
  },
  {
    path: "/profile",
    title: "Profile",
    description: "Investigator profile, clearance status, and recovered logs.",
    category: "Account",
  },
  {
    path: "/contact",
    title: "Contact",
    description: "Transmission relay and project maintainer contact details.",
    category: "Support",
  },
];

function levenshtein(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  const dp: number[][] = Array.from({ length: m + 1 }, () =>
    Array(n + 1).fill(0)
  );

  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + cost
      );
      // Damerau transposition check for adjacent swapped characters
      if (
        i > 1 &&
        j > 1 &&
        a[i - 1] === b[j - 2] &&
        a[i - 2] === b[j - 1]
      ) {
        dp[i][j] = Math.min(dp[i][j], dp[i - 2][j - 2] + 1);
      }
    }
  }
  return dp[m][n];
}

function explainDifference(inputSeg: string, targetSeg: string): string {
  if (!inputSeg || inputSeg === "") {
    return "Root path fallback";
  }
  if (inputSeg === targetSeg) {
    return "Exact segment match";
  }
  if (targetSeg.startsWith(inputSeg)) {
    return `Truncated prefix ("${inputSeg}" -> "${targetSeg}")`;
  }
  if (inputSeg.startsWith(targetSeg)) {
    return `Extra suffix characters on "${targetSeg}"`;
  }
  if (Math.abs(inputSeg.length - targetSeg.length) === 1) {
    return inputSeg.length < targetSeg.length
      ? `Likely missing character in "${inputSeg}"`
      : `Likely extra character in "${inputSeg}"`;
  }
  // Check adjacent transposition
  if (inputSeg.length === targetSeg.length) {
    let diffs = 0;
    for (let i = 0; i < inputSeg.length; i++) {
      if (inputSeg[i] !== targetSeg[i]) diffs++;
    }
    if (diffs <= 2) {
      return `Possible typo or transposed letters ("${inputSeg}" vs "${targetSeg}")`;
    }
  }
  if (targetSeg.includes(inputSeg) || inputSeg.includes(targetSeg)) {
    return `Partial keyword overlap with "${targetSeg}"`;
  }
  return `Closest phonetic/edit match (${targetSeg})`;
}

export function normalizePathname(rawPath: string): string {
  const cleaned = rawPath.split("?")[0].split("#")[0].trim().toLowerCase();
  if (!cleaned || cleaned === "/") return "/";
  return "/" + cleaned.replace(/^\/+|\/+$/g, "");
}

/**
 * Compares a requested pathname against ROUTE_REGISTRY using Damerau-Levenshtein
 * fuzzy matching and returns ranked recommendations with confidence & explanation.
 */
export function matchRoutes(rawPathname: string): RouteMatch[] {
  const normalized = normalizePathname(rawPathname);
  const inputSeg = normalized === "/" ? "" : normalized.slice(1).split("/").pop() || "";

  const scored: RouteMatch[] = ROUTE_REGISTRY.map((route) => {
    const targetSeg = route.path === "/" ? "home" : route.path.slice(1);
    const effectiveInput = inputSeg || "home";

    const dist = levenshtein(effectiveInput, targetSeg);
    const maxLen = Math.max(effectiveInput.length, targetSeg.length, 1);
    let score = Math.round(((maxLen - dist) / maxLen) * 100);

    // Boost prefix or substring matches
    if (targetSeg.startsWith(effectiveInput) && effectiveInput.length >= 2) {
      score = Math.max(score, 78);
    } else if (
      (targetSeg.includes(effectiveInput) || effectiveInput.includes(targetSeg)) &&
      effectiveInput.length >= 3
    ) {
      score = Math.max(score, 70);
    }

    score = Math.max(5, Math.min(99, score));
    if (normalized === route.path) score = 100;

    return {
      route,
      confidence: score,
      reason: explainDifference(effectiveInput, targetSeg),
    };
  });

  return scored.sort((a, b) => b.confidence - a.confidence);
}

export function searchRoutes(query: string): RouteEntry[] {
  const q = query.trim().toLowerCase();
  if (!q) return ROUTE_REGISTRY;
  return ROUTE_REGISTRY.filter(
    (r) =>
      r.path.toLowerCase().includes(q) ||
      r.title.toLowerCase().includes(q) ||
      r.description.toLowerCase().includes(q) ||
      r.category.toLowerCase().includes(q)
  );
}
