import Link from "next/link";
import type { GitHubRepo, GitHubUser } from "@/lib/types";
import { formatSize, formatDate } from "@/lib/utils";

type RepoListProps = {
  repos: GitHubRepo[];
  user: GitHubUser | null;
  sort: "updated" | "stars";
  hasMore: boolean;
  loadingMore: boolean;
  onSortChange: (sort: "updated" | "stars") => void;
  onLoadMore: () => void;
};

function getRepoOwner(repo: GitHubRepo, fallbackLogin?: string | null): string {
  return repo.owner?.login ?? repo.full_name?.split("/")[0] ?? fallbackLogin ?? "";
}

export function RepoList({
  repos,
  user,
  sort,
  hasMore,
  loadingMore,
  onSortChange,
  onLoadMore,
}: RepoListProps) {
  if (repos.length === 0) return null;

  return (
    <>
      <div role="group" aria-label="Sort repositories">
        <span>Sort by: </span>
        <button
          type="button"
          onClick={() => onSortChange("updated")}
          aria-pressed={sort === "updated"}
        >
          Most recently updated
        </button>
        <button
          type="button"
          onClick={() => onSortChange("stars")}
          aria-pressed={sort === "stars"}
        >
          Most starred
        </button>
      </div>
      <ul>
        {repos.map((repo) => {
          const repoOwner = getRepoOwner(repo, user?.login);
          return (
            <li key={repo.id}>
              <a href={repo.html_url} target="_blank" rel="noopener noreferrer">
                {repo.name}
              </a>
              {repoOwner && (
                <>
                  {" · "}
                  <Link href={`/repo/${repoOwner}/${repo.name}`}>Details</Link>
                </>
              )}
              <p>{repo.description ?? "(no description)"}</p>
              <p>
                ⭐ {repo.stargazers_count ?? 0} · forks: {repo.forks_count ?? 0} · open
                issues: {repo.open_issues_count ?? 0} · size:{" "}
                {repo.size != null ? formatSize(repo.size) : "—"} · updated:{" "}
                {repo.updated_at ? formatDate(repo.updated_at) : "—"}
              </p>
            </li>
          );
        })}
      </ul>
      {hasMore && (
        <button
          type="button"
          onClick={onLoadMore}
          disabled={loadingMore}
          aria-busy={loadingMore}
        >
          {loadingMore ? "Loading…" : "Load more"}
        </button>
      )}
    </>
  );
}
