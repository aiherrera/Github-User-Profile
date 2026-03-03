"use client";

import Link from "next/link";
import { useState, useCallback, useRef, useEffect } from "react";
import { SearchUser } from "@/components/SearchUser";
import { UserBadge } from "@/components/UserBadge";
import { RepoList } from "@/components/RepoList";
import type { GitHubUser, GitHubRepo } from "@/lib/types";
import { useRepos } from "@/hooks/useRepos";

export default function HomePage() {
  const [user, setUser] = useState<GitHubUser | null>(null);
  const [searchError, setSearchError] = useState<string | null>(null);
  const resultsRef = useRef<HTMLDivElement>(null);

  const {
    repos,
    sort,
    loadingMore,
    hasMore,
    setReposFromSearch,
    handleSortChange,
    handleLoadMore,
  } = useRepos({
    user,
    onError: (msg) => setSearchError(msg),
  });

  const handleSearch = useCallback(
    (result: { user: GitHubUser | null; repos: GitHubRepo[]; error: string | null }) => {
      setUser(result.user);
      setReposFromSearch(result.repos);
      setSearchError(result.error);
    },
    [setReposFromSearch]
  );

  // focus results for keyboard/screen reader
  useEffect(() => {
    if (user && !searchError && resultsRef.current) {
      resultsRef.current.focus();
    }
  }, [user, searchError]);

  return (
    <main id="main" style={{ padding: 16 }}>
      <h1>GitHub Profile Explorer</h1>
      <p>
        Starter project for the frontend coding challenge. Follow README.md.
      </p>

      <hr />

      <section aria-label="Search section">
        <SearchUser onSearchComplete={handleSearch} />
      </section>

      <section aria-label="User section">
        <h2>User</h2>
        {user ? (
          <UserBadge user={user} resultsRef={resultsRef} />
        ) : searchError ? (
          <p role="alert" aria-live="polite">
            {searchError}
          </p>
        ) : (
          <p>Enter a username to search.</p>
        )}
      </section>

      {/* TODO: add retry on error */}
      <section aria-label="Repositories section" id="repos-results">
        <h2>Repositories</h2>
        {repos.length > 0 ? (
          <RepoList
            repos={repos}
            user={user}
            sort={sort}
            hasMore={hasMore}
            loadingMore={loadingMore}
            onSortChange={handleSortChange}
            onLoadMore={handleLoadMore}
          />
        ) : user && searchError ? (
          <p role="alert" aria-live="polite">
            {searchError}
          </p>
        ) : user ? (
          <p aria-live="polite">No repositories found.</p>
        ) : (
          <p>Repositories will appear after a successful search.</p>
        )}
      </section>
    </main>
  );
}
