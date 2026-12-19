import type {GitHubRepo, GitHubUser} from '../types';

export interface GitHubArchiveResult {
  user: GitHubUser;
  repos: GitHubRepo[];
}

export async function fetchGitHubArchive(username: string): Promise<GitHubArchiveResult> {
  const clean = username.trim().replace(/^@/, '');
  if (!clean) {
    throw new Error('Enter a GitHub username to load live repositories.');
  }

  const [userRes, reposRes] = await Promise.all([
    fetch(`https://api.github.com/users/${encodeURIComponent(clean)}`),
    fetch(
      `https://api.github.com/users/${encodeURIComponent(clean)}/repos?sort=updated&per_page=8&type=owner`
    ),
  ]);

  if (userRes.status === 404) {
    throw new Error(`No public GitHub profile found for "${clean}".`);
  }
  if (userRes.status === 403 || reposRes.status === 403) {
    throw new Error('GitHub API rate limit reached. Try again in a moment.');
  }
  if (!userRes.ok || !reposRes.ok) {
    throw new Error('Unable to reach GitHub right now.');
  }

  const user = (await userRes.json()) as GitHubUser;
  const rawRepos = (await reposRes.json()) as GitHubRepo[];
  const repos = rawRepos.filter((r) => !r.fork).slice(0, 6);

  return {user, repos};
}
