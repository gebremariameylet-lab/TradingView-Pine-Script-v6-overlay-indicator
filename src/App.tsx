import {useCallback, useEffect, useState} from 'react';
import {ArrowUpRight} from 'lucide-react';
import {
  DEFAULT_SITE_STATE,
  STORAGE_KEY,
  THEME_STORAGE_KEY,
} from './data/defaults';
import {fetchGitHubArchive} from './lib/github';
import type {GitHubRepo, GitHubUser, SiteState} from './types';
import {CustomizeDrawer} from './components/CustomizeDrawer';
import {PineScriptView} from './components/PineScriptView';
import {QuietPrompt} from './components/QuietPrompt';
import {ReadmeModal} from './components/ReadmeModal';
import {SlitMark} from './components/SlitMark';

type ThemeMode = 'dark' | 'light';

function loadInitialState(): SiteState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_SITE_STATE;
    const parsed = JSON.parse(raw) as Partial<SiteState>;
    return {
      profile: {...DEFAULT_SITE_STATE.profile, ...(parsed.profile ?? {})},
      entries: Array.isArray(parsed.entries)
        ? parsed.entries
        : DEFAULT_SITE_STATE.entries,
      notes: Array.isArray(parsed.notes)
        ? parsed.notes
        : DEFAULT_SITE_STATE.notes,
      plates: [],
    };
  } catch {
    return DEFAULT_SITE_STATE;
  }
}

function loadInitialTheme(): ThemeMode {
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'light' || saved === 'dark') return saved;
  } catch {
    // ignore storage errors
  }
  return 'dark';
}

function formatLocalClock(timezone: string): string {
  try {
    return new Intl.DateTimeFormat('en-GB', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
      timeZone: timezone || undefined,
    }).format(new Date());
  } catch {
    return new Intl.DateTimeFormat('en-GB', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    }).format(new Date());
  }
}

export default function App() {
  const [siteState, setSiteState] = useState<SiteState>(loadInitialState);
  const [theme, setTheme] = useState<ThemeMode>(loadInitialTheme);
  const [customizeOpen, setCustomizeOpen] = useState(false);
  const [readmeOpen, setReadmeOpen] = useState(false);
  const [clockText, setClockText] = useState(() =>
    formatLocalClock(DEFAULT_SITE_STATE.profile.timezone)
  );

  const [githubUser, setGithubUser] = useState<GitHubUser | null>(null);
  const [githubRepos, setGithubRepos] = useState<GitHubRepo[]>([]);
  const [githubLoading, setGithubLoading] = useState(false);
  const [githubError, setGithubError] = useState<string | null>(null);

  const {profile, notes} = siteState;

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // ignore storage errors
    }
  }, [theme]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(siteState));
    } catch {
      // ignore storage errors
    }
  }, [siteState]);

  useEffect(() => {
    const titleName = profile.fullName.trim() || profile.wordmark;
    document.title = `${titleName} — mt4-manager.pine`;
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
      metaDesc.setAttribute(
        'content',
        'mt4-manager.pine — TradingView Pine Script v6 overlay indicator.'
      );
    }
  }, [profile.fullName, profile.wordmark]);

  useEffect(() => {
    const updateClock = () => setClockText(formatLocalClock(profile.timezone));
    updateClock();
    const timer = window.setInterval(updateClock, 1000);
    return () => window.clearInterval(timer);
  }, [profile.timezone]);

  const loadGitHub = useCallback(async (rawUsername: string) => {
    const clean = rawUsername.trim().replace(/^@/, '');
    if (!clean) {
      setGithubUser(null);
      setGithubRepos([]);
      setGithubError(null);
      return;
    }

    setGithubLoading(true);
    setGithubError(null);
    try {
      const result = await fetchGitHubArchive(clean);
      setGithubUser(result.user);
      setGithubRepos(result.repos);
    } catch (error) {
      setGithubUser(null);
      setGithubRepos([]);
      setGithubError(
        error instanceof Error ? error.message : 'GitHub request failed.'
      );
    } finally {
      setGithubLoading(false);
    }
  }, []);

  useEffect(() => {
    if (profile.githubUsername.trim()) {
      void loadGitHub(profile.githubUsername);
    } else {
      setGithubUser(null);
      setGithubRepos([]);
      setGithubError(null);
    }
  }, [profile.githubUsername, loadGitHub]);

  const scrollToSection = useCallback((sectionId: string) => {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({behavior: 'smooth', block: 'start'});
    }
  }, []);

  const handleReset = useCallback(() => {
    setSiteState(DEFAULT_SITE_STATE);
    setGithubUser(null);
    setGithubRepos([]);
    setGithubError(null);
  }, []);

  const cleanGitHub = profile.githubUsername.trim().replace(/^@/, '');

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--ink)] flex flex-col">
      <header className="sticky top-0 z-40 bg-[var(--bg)]/92 backdrop-blur-md border-b border-[var(--line)]">
        <div className="mx-auto max-w-[1080px] px-6 sm:px-10 h-16 flex items-center justify-between gap-8">
          <a
            href="#top"
            className="inline-flex items-center gap-3 font-display text-lg sm:text-xl font-normal tracking-wide text-[var(--ink)] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent)]"
          >
            <SlitMark className="w-3.5 h-3.5 text-[var(--ink)] shrink-0" />
            <span>{profile.wordmark}</span>
          </a>

          <span className="text-xs font-mono-tabular text-[var(--ink-muted)] whitespace-nowrap shrink-0">
            {clockText} · {profile.location}
          </span>
        </div>
      </header>

      <main id="top" className="flex-1 mx-auto w-full max-w-[1080px] px-6 sm:px-10">
        <section id="pine" className="scroll-mt-20 pt-14 pb-20 sm:pt-20 sm:pb-24">
          <PineScriptView />
        </section>

        {cleanGitHub && (githubLoading || githubRepos.length > 0 || githubError) && (
          <section id="code" className="scroll-mt-20 py-12 border-t border-[var(--line)]">
            <div className="flex items-baseline justify-between gap-4 mb-6">
              <span className="text-xs font-mono-tabular text-[var(--ink-muted)]">
                github.com/{cleanGitHub}
              </span>
              <a
                href={
                  githubUser?.html_url ||
                  `https://github.com/${encodeURIComponent(cleanGitHub)}`
                }
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-xs font-mono-tabular text-[var(--ink-muted)] hover:text-[var(--ink)] transition-colors whitespace-nowrap shrink-0"
              >
                <span>profile</span>
                <ArrowUpRight className="w-3 h-3" strokeWidth={1.5} />
              </a>
            </div>

            {githubLoading && (
              <p className="text-xs font-mono-tabular text-[var(--ink-muted)] py-2">
                Loading repositories…
              </p>
            )}
            {!githubLoading && githubError && (
              <p className="text-xs font-mono-tabular text-[var(--ink-muted)] py-2">
                {githubError}
              </p>
            )}
            {!githubLoading && !githubError && githubRepos.length > 0 && (
              <ul className="divide-y divide-[var(--line)] border-t border-b border-[var(--line)]">
                {githubRepos.map((repo) => (
                  <li key={repo.id}>
                    <a
                      href={repo.html_url}
                      target="_blank"
                      rel="noreferrer"
                      className="group py-4 flex items-baseline justify-between gap-6 hover:text-[var(--accent)] transition-colors"
                    >
                      <div className="min-w-0 space-y-0.5">
                        <span className="text-sm font-mono-tabular block truncate">
                          {repo.name}
                        </span>
                        {repo.description && (
                          <span className="text-xs text-[var(--ink-muted)] block truncate">
                            {repo.description}
                          </span>
                        )}
                      </div>
                      <span className="text-xs font-mono-tabular text-[var(--ink-muted)] shrink-0">
                        {repo.language || '—'} · {repo.updated_at.slice(0, 7)}
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </section>
        )}

        <section id="log" className="scroll-mt-20 py-16 border-t border-[var(--line)]">
          <ol className="max-w-2xl divide-y divide-[var(--line)] border-t border-b border-[var(--line)]">
            {notes.map((note) => (
              <li
                key={note.id}
                className="py-4 grid grid-cols-1 sm:grid-cols-12 gap-2 sm:gap-6 items-baseline"
              >
                <time
                  dateTime={note.date}
                  className="sm:col-span-3 text-xs font-mono-tabular text-[var(--ink-muted)]"
                >
                  {note.date}
                </time>
                <p className="sm:col-span-9 text-sm text-[var(--ink)]">
                  {note.text}
                </p>
              </li>
            ))}
          </ol>
        </section>
      </main>

      <footer className="border-t border-[var(--line)]">
        <div className="mx-auto max-w-[1080px] px-6 sm:px-10 py-10 flex flex-col sm:flex-row sm:items-end justify-between gap-8">
          <QuietPrompt
            githubUsername={profile.githubUsername}
            onNavigate={scrollToSection}
            onSetTheme={setTheme}
            onOpenCustomize={() => setCustomizeOpen(true)}
            onOpenReadme={() => setReadmeOpen(true)}
          />

          <div className="flex flex-wrap items-center gap-6 text-xs font-mono-tabular text-[var(--ink-muted)]">
            <button
              type="button"
              onClick={() => setReadmeOpen(true)}
              className="hover:text-[var(--ink)] transition-colors whitespace-nowrap shrink-0"
            >
              README.md
            </button>
            <span className="whitespace-nowrap shrink-0">
              {profile.bio} · 2023—2024
            </span>
          </div>
        </div>
      </footer>

      <ReadmeModal
        open={readmeOpen}
        name={profile.fullName}
        githubUsername={profile.githubUsername}
        onClose={() => setReadmeOpen(false)}
      />

      <CustomizeDrawer
        open={customizeOpen}
        state={siteState}
        githubLoading={githubLoading}
        githubError={githubError}
        onClose={() => setCustomizeOpen(false)}
        onSave={setSiteState}
        onRefreshGitHub={(handle) => void loadGitHub(handle)}
        onReset={handleReset}
      />
    </div>
  );
}
