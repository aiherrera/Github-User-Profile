import type { GitHubRepo } from "@/lib/types";

export const REPOS_PER_PAGE = 20;

// user repos = array, search = { items }
export function parseReposResponse(data: unknown): GitHubRepo[] {
  if (Array.isArray(data)) return data as GitHubRepo[];
  const obj = data as { items?: GitHubRepo[] };
  return Array.isArray(obj?.items) ? obj.items : [];
}

export function formatSize(kb: number): string {
  if (kb < 1024) return `${kb} KB`;
  return `${(kb / 1024).toFixed(1)} MB`;
}

export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}
