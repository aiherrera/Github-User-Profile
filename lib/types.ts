export type GitHubUser = {
  login: string;
  avatar_url?: string;
  name?: string | null;
  html_url?: string;
  followers?: number;
  following?: number;
};

export type GitHubRepo = {
  id: number;
  name: string;
  full_name?: string;
  description?: string | null;
  stargazers_count?: number;
  forks_count?: number;
  open_issues_count?: number;
  size?: number;
  updated_at?: string;
  html_url?: string;
  owner?: { login?: string };
};

export type SearchResult = {
  user: GitHubUser | null;
  repos: GitHubRepo[];
  error: string | null;
};
