import { useState, useCallback } from "react";
import type { GitHubUser, GitHubRepo } from "@/lib/types";
import { REPOS_PER_PAGE, parseReposResponse } from "@/lib/utils";

type UseReposOptions = {
  user: GitHubUser | null;
  onError?: (message: string) => void;
};

// Kept in hook for clarity - could inline in page later if we want less abstraction
export function useRepos({ user, onError }: UseReposOptions) {
  const [repos, setRepos] = useState<GitHubRepo[]>([]);
  const [sort, setSort] = useState<"updated" | "stars">("updated");
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(true);

  const fetchRepos = useCallback(
    async (page: number, append: boolean, sortParam?: "updated" | "stars") => {
      if (!user) return;
      const sortToUse = sortParam ?? sort;
      setLoadingMore(true);
      try {
        const res = await fetch(
          `/api/github/repos?username=${encodeURIComponent(user.login)}&page=${page}&sort=${sortToUse}`
        );
        const data = await res.json();
        const nextRepos = parseReposResponse(data);
        setRepos((prev) => (append ? [...prev, ...nextRepos] : nextRepos));
        setHasMore(nextRepos.length >= REPOS_PER_PAGE);
      } catch {
        // TODO: add retry
        onError?.("Could not load more repositories");
      } finally {
        setLoadingMore(false);
      }
    },
    [user, sort, onError]
  );

  const handleSortChange = useCallback(
    (newSort: "updated" | "stars") => {
      if (newSort === sort) return;
      setSort(newSort);
      fetchRepos(1, false, newSort);
    },
    [sort, fetchRepos]
  );

  const handleLoadMore = useCallback(() => {
    const nextPage = Math.floor(repos.length / REPOS_PER_PAGE) + 1;
    fetchRepos(nextPage, true);
  }, [repos.length, fetchRepos]);

  const setReposFromSearch = useCallback((newRepos: GitHubRepo[]) => {
    setRepos(newRepos);
    setSort("updated");
    setHasMore(newRepos.length >= REPOS_PER_PAGE);
  }, []);

  return {
    repos,
    sort,
    loadingMore,
    hasMore,
    setReposFromSearch,
    handleSortChange,
    handleLoadMore,
    fetchRepos,
  };
}
