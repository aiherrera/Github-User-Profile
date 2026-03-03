"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { formatDate, formatSize } from "@/lib/utils";

// local type - could share with GitHubRepo but API shape slightly different
type RepoData = {
  name?: string;
  description?: string | null;
  html_url?: string;
  stargazers_count?: number;
  forks_count?: number;
  open_issues_count?: number;
  size?: number;
  updated_at?: string;
  language?: string | null;
};

export default function RepoPage() {
  const params = useParams();
  const owner = params.owner as string;
  const repo = params.repo as string;

  const [data, setData] = useState<RepoData | null | "loading">("loading");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!owner || !repo) return;
    let cancelled = false;
    setData("loading");
    setError(null);

    fetch(
      `/api/github/repo?owner=${encodeURIComponent(owner)}&repo=${encodeURIComponent(repo)}`
    )
      .then((res) => {
        if (!res.ok) throw new Error("Not found");
        return res.json();
      })
      .then((json) => {
        if (!cancelled) setData(json);
      })
      .catch(() => {
        if (!cancelled) {
          setData(null);
          setError("Repository not found");
        }
      });

    return () => { cancelled = true; };
  }, [owner, repo]);

  if (data === "loading") {
    return (
      <main id="main" style={{ padding: 16 }}>
        <h1>Repo Details</h1>
        {/* TODO: skeleton would be nicer */}
        <p aria-live="polite">Loading…</p>
      </main>
    );
  }

  if (error || !data) {
    return (
      <main id="main" style={{ padding: 16 }}>
        <h1>Repo Details</h1>
        <p>{error ?? "Repository not found."}</p>
        <Link href="/">Back to search</Link>
      </main>
    );
  }

  const repoUrl = data.html_url ?? `https://github.com/${owner}/${repo}`;

  return (
    <main id="main" style={{ padding: 16 }}>
      <h1>{data.name ?? repo}</h1>
      {data.description && <p>{data.description}</p>}
      <dl>
        <dt>Stars</dt>
        <dd>{data.stargazers_count ?? 0}</dd>
        <dt>Forks</dt>
        <dd>{data.forks_count ?? 0}</dd>
        <dt>Open issues</dt>
        <dd>{data.open_issues_count ?? 0}</dd>
        <dt>Size</dt>
        <dd>{data.size != null ? formatSize(data.size) : "—"}</dd>
        <dt>Last updated</dt>
        <dd>{data.updated_at ? formatDate(data.updated_at) : "—"}</dd>
        {data.language && (
          <>
            <dt>Language</dt>
            <dd>{data.language}</dd>
          </>
        )}
      </dl>
      <p>
        <a href={repoUrl} target="_blank" rel="noopener noreferrer">
          View on GitHub
        </a>
      </p>
      <Link href="/">Back to search</Link>
    </main>
  );
}
