export type EntryCategory = 'Code' | 'Notes' | 'Objects';

export interface SiteProfile {
  wordmark: string;
  fullName: string;
  headline: string;
  bio: string;
  location: string;
  timezone: string;
  statusLabel: string;
  email: string;
  githubUsername: string;
  aboutHeading: string;
  aboutBody: string[];
  secretLine: string;
  heroCaption: string;
}

export interface IndexEntry {
  id: string;
  title: string;
  category: EntryCategory;
  year: string;
  summary: string;
  detail: string;
  url?: string;
  image?: string;
  meta: string;
}

export interface FieldNote {
  id: string;
  date: string;
  text: string;
}

export interface ArchivePlate {
  id: string;
  title: string;
  location: string;
  year: string;
  camera: string;
  exposure: string;
  caption: string;
  image: string;
}

export interface GitHubRepo {
  id: number;
  name: string;
  description: string | null;
  html_url: string;
  language: string | null;
  stargazers_count: number;
  updated_at: string;
  fork: boolean;
}

export interface GitHubUser {
  login: string;
  name: string | null;
  bio: string | null;
  public_repos: number;
  html_url: string;
  avatar_url: string;
}

export interface SiteState {
  profile: SiteProfile;
  entries: IndexEntry[];
  notes: FieldNote[];
  plates: ArchivePlate[];
}
