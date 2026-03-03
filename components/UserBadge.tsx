import type { GitHubUser } from "@/lib/types";

type UserBadgeProps = {
  user: GitHubUser;
  resultsRef?: React.RefObject<HTMLDivElement | null>;
};

export function UserBadge({ user, resultsRef }: UserBadgeProps) {
  return (
    <div
      ref={resultsRef}
      tabIndex={resultsRef ? -1 : undefined}
      aria-live="polite"
      aria-label={`Profile for ${user.login}`}
    >
      <img
        src={user.avatar_url}
        alt={`${user.login} avatar`}
        width={48}
        height={48}
      />
      <p>{user.name ?? user.login}</p>
      <p>Followers: {user.followers ?? 0} · Following: {user.following ?? 0}</p>
      {user.html_url && (
        <a href={user.html_url} target="_blank" rel="noopener noreferrer">
          View on GitHub
        </a>
      )}
    </div>
  );
}
