"use client";

import { useState, useCallback } from "react";
import type { SearchResult } from "@/lib/types";
import { parseReposResponse } from "@/lib/utils";

type SearchUserProps = {
  onSearchComplete: (result: SearchResult) => void;
};

export function SearchUser({ onSearchComplete }: SearchUserProps) {
  const [username, setUsername] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = useCallback(
    async (e: React.SubmitEvent<HTMLFormElement>) => {
      e.preventDefault();
      const trimmed = username.trim();
      if (!trimmed) return;

      setLoading(true);
      setError(null);

      try {
        const [userRes, reposRes] = await Promise.all([
          fetch(`/api/github/user?username=${encodeURIComponent(trimmed)}`),
          fetch(
            `/api/github/repos?username=${encodeURIComponent(trimmed)}&page=1&sort=updated`
          ),
        ]);

        const userData = await userRes.json();
        const reposData = await reposRes.json();

        if (!userRes.ok) {
          const msg =
            userData?.error === "username is required"
              ? "Please enter a username"
              : userData?.error ?? "User not found";
          onSearchComplete({ user: null, repos: [], error: msg });
          setError(msg);
          return;
        }

        if (!reposRes.ok) {
          onSearchComplete({
            user: userData,
            repos: [],
            error: "Could not load repositories",
          });
          setError("Could not load repositories");
          return;
        }

        const repos = parseReposResponse(reposData);
        onSearchComplete({ user: userData, repos, error: null });
        setError(null);
      } catch {
        // TODO: retry on network fail
        const msg = "Network failure";
        onSearchComplete({ user: null, repos: [], error: msg });
        setError(msg);
      } finally {
        setLoading(false);
      }
    },
    [username, onSearchComplete]
  );

  return (
    <form onSubmit={handleSubmit} aria-labelledby="search-heading">
      <h2 id="search-heading">Search</h2>
      <label htmlFor="username">GitHub username</label>
      <input
        id="username"
        type="text"
        value={username}
        onChange={(e) => setUsername(e.target.value)}
        disabled={loading}
        placeholder="e.g. octocat"
        autoComplete="username"
        aria-describedby={error ? "search-error" : undefined}
        aria-invalid={!!error}
      />
      <button type="submit" disabled={loading}>
        {loading ? "Searching…" : "Search"}
      </button>
      {error && (
        <p id="search-error" role="alert" aria-live="polite">
          {error}
        </p>
      )}
    </form>
  );
}
