import {useEffect, useState} from 'react';
import {Download, Plus, RotateCcw, Trash2, X} from 'lucide-react';
import type {EntryCategory, FieldNote, IndexEntry, SiteState} from '../types';

interface CustomizeDrawerProps {
  open: boolean;
  state: SiteState;
  githubLoading: boolean;
  githubError: string | null;
  onClose: () => void;
  onSave: (next: SiteState) => void;
  onRefreshGitHub: (username: string) => void;
  onReset: () => void;
}

type DrawerTab = 'identity' | 'entries' | 'notes';

export function CustomizeDrawer({
  open,
  state,
  githubLoading,
  githubError,
  onClose,
  onSave,
  onRefreshGitHub,
  onReset,
}: CustomizeDrawerProps) {
  const [tab, setTab] = useState<DrawerTab>('identity');
  const [draft, setDraft] = useState<SiteState>(state);
  const [newEntryTitle, setNewEntryTitle] = useState('');
  const [newEntryCategory, setNewEntryCategory] = useState<EntryCategory>('Code');
  const [newEntrySummary, setNewEntrySummary] = useState('');
  const [newEntryUrl, setNewEntryUrl] = useState('');
  const [newNoteText, setNewNoteText] = useState('');

  useEffect(() => {
    if (open) {
      setDraft(state);
    }
  }, [open, state]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  if (!open) return null;

  const updateProfile = <K extends keyof SiteState['profile']>(
    key: K,
    value: SiteState['profile'][K]
  ) => {
    setDraft((prev) => ({
      ...prev,
      profile: {...prev.profile, [key]: value},
    }));
  };

  const handleAddEntry = () => {
    const title = newEntryTitle.trim();
    if (!title) return;
    const year = String(new Date().getFullYear());
    const entry: IndexEntry = {
      id: `entry-${Date.now()}`,
      title,
      category: newEntryCategory,
      year,
      summary: newEntrySummary.trim() || 'Added to the index.',
      detail:
        newEntrySummary.trim() ||
        'A quiet addition to the archive. Edit or replace this note anytime.',
      url: newEntryUrl.trim() || undefined,
      meta: `${newEntryCategory} · ${year}`,
    };
    setDraft((prev) => ({...prev, entries: [entry, ...prev.entries]}));
    setNewEntryTitle('');
    setNewEntrySummary('');
    setNewEntryUrl('');
  };

  const handleRemoveEntry = (id: string) => {
    setDraft((prev) => ({
      ...prev,
      entries: prev.entries.filter((item) => item.id !== id),
    }));
  };

  const handleAddNote = () => {
    const text = newNoteText.trim();
    if (!text) return;
    const note: FieldNote = {
      id: `note-${Date.now()}`,
      date: new Date().toISOString().slice(0, 10),
      text,
    };
    setDraft((prev) => ({...prev, notes: [note, ...prev.notes]}));
    setNewNoteText('');
  };

  const handleRemoveNote = (id: string) => {
    setDraft((prev) => ({
      ...prev,
      notes: prev.notes.filter((item) => item.id !== id),
    }));
  };

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(draft, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'quiet-index.json';
    anchor.click();
    URL.revokeObjectURL(url);
  };

  const handleDownloadMark = () => {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240"><rect width="240" height="240" fill="#080809"/><rect x="140" y="0" width="30" height="240" fill="#eae9e4"/></svg>`;
    const blob = new Blob([svg], {type: 'image/svg+xml'});
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'slit-mark.svg';
    anchor.click();
    URL.revokeObjectURL(url);
  };

  const handleSave = () => {
    onSave(draft);
    const trimmedHandle = draft.profile.githubUsername.trim();
    if (trimmedHandle && trimmedHandle !== state.profile.githubUsername.trim()) {
      onRefreshGitHub(trimmedHandle);
    }
    onClose();
  };

  const previewName = draft.profile.fullName.trim() || draft.profile.wordmark;
  const previewTitle =
    previewName === draft.profile.wordmark
      ? `${previewName} — Personal Archive`
      : `${previewName} — ${draft.profile.wordmark}`;
  const previewUrl =
    typeof window !== 'undefined'
      ? `${window.location.host}`
      : 'quiet-index.local';

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/65 backdrop-blur-sm animate-quiet-enter"
      role="dialog"
      aria-modal="true"
      aria-labelledby="customize-title"
      onClick={onClose}
    >
      <aside
        className="w-full max-w-xl h-full bg-[var(--bg)] text-[var(--ink)] border-l border-[var(--line-strong)] flex flex-col"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 px-6 py-5 border-b border-[var(--line)] shrink-0">
          <div>
            <h2 id="customize-title" className="font-display text-2xl font-normal leading-tight">
              Customize this index
            </h2>
            <p className="text-xs text-[var(--ink-muted)] mt-0.5">
              Saved locally in your browser.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close customize drawer"
            className="inline-flex items-center justify-center w-9 h-9 text-[var(--ink-muted)] hover:text-[var(--ink)] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
          >
            <X className="w-4 h-4" strokeWidth={1.5} />
          </button>
        </div>

        <div className="flex items-center gap-6 px-6 border-b border-[var(--line)] shrink-0">
          {(['identity', 'entries', 'notes'] as DrawerTab[]).map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setTab(item)}
              className={`py-3 text-sm capitalize border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                tab === item
                  ? 'border-[var(--accent)] text-[var(--ink)]'
                  : 'border-transparent text-[var(--ink-muted)] hover:text-[var(--ink)]'
              }`}
            >
              {item}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-6 space-y-6">
          {tab === 'identity' && (
            <>
              <div className="p-4 bg-[var(--surface)] border border-[var(--line)] space-y-1.5">
                <p className="text-xs text-[var(--ink-muted)]">
                  Search result preview
                </p>
                <p className="text-xs font-mono-tabular text-[var(--ink-muted)]">
                  {previewUrl}
                </p>
                <p className="text-[15px] font-medium text-[var(--ink)]">
                  {previewTitle}
                </p>
                <p className="text-xs leading-relaxed text-[var(--ink-muted)] line-clamp-2">
                  {draft.profile.bio}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="block space-y-1.5">
                  <span className="text-xs text-[var(--ink-muted)]">Site wordmark</span>
                  <input
                    type="text"
                    value={draft.profile.wordmark}
                    onChange={(event) => updateProfile('wordmark', event.target.value)}
                    className="w-full px-3 py-2 text-sm bg-transparent border border-[var(--line-strong)] focus:border-[var(--ink)] focus:outline-none"
                  />
                </label>
                <label className="block space-y-1.5">
                  <span className="text-xs text-[var(--ink-muted)]">Your name / initials</span>
                  <input
                    type="text"
                    value={draft.profile.fullName}
                    onChange={(event) => updateProfile('fullName', event.target.value)}
                    className="w-full px-3 py-2 text-sm bg-transparent border border-[var(--line-strong)] focus:border-[var(--ink)] focus:outline-none"
                  />
                </label>
              </div>

              <label className="block space-y-1.5">
                <span className="text-xs text-[var(--ink-muted)]">Hero headline</span>
                <input
                  type="text"
                  value={draft.profile.headline}
                  onChange={(event) => updateProfile('headline', event.target.value)}
                  className="w-full px-3 py-2 text-sm bg-transparent border border-[var(--line-strong)] focus:border-[var(--ink)] focus:outline-none"
                />
              </label>

              <label className="block space-y-1.5">
                <span className="text-xs text-[var(--ink-muted)]">Quiet bio</span>
                <textarea
                  rows={3}
                  value={draft.profile.bio}
                  onChange={(event) => updateProfile('bio', event.target.value)}
                  className="w-full px-3 py-2 text-sm bg-transparent border border-[var(--line-strong)] focus:border-[var(--ink)] focus:outline-none resize-none"
                />
              </label>

              <div className="space-y-1.5">
                <span className="text-xs text-[var(--ink-muted)]">GitHub username (pulls live public repos)</span>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={draft.profile.githubUsername}
                    placeholder="e.g. torvalds"
                    onChange={(event) => updateProfile('githubUsername', event.target.value)}
                    className="flex-1 px-3 py-2 text-sm font-mono-tabular bg-transparent border border-[var(--line-strong)] focus:border-[var(--ink)] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => onRefreshGitHub(draft.profile.githubUsername)}
                    disabled={githubLoading || !draft.profile.githubUsername.trim()}
                    className="px-4 py-2 text-xs border border-[var(--line-strong)] hover:border-[var(--ink)] disabled:opacity-40 transition-colors whitespace-nowrap shrink-0"
                  >
                    {githubLoading ? 'Loading…' : 'Sync'}
                  </button>
                </div>
                {githubError && (
                  <p className="text-xs text-[var(--accent)]">{githubError}</p>
                )}
              </div>

              <label className="block space-y-1.5">
                <span className="text-xs text-[var(--ink-muted)]">Zone / location label</span>
                <input
                  type="text"
                  value={draft.profile.location}
                  onChange={(event) => updateProfile('location', event.target.value)}
                  className="w-full px-3 py-2 text-sm bg-transparent border border-[var(--line-strong)] focus:border-[var(--ink)] focus:outline-none"
                />
              </label>

              <label className="block space-y-1.5">
                <span className="text-xs text-[var(--ink-muted)]">Hidden prompt line (revealed by typing "who")</span>
                <input
                  type="text"
                  value={draft.profile.secretLine}
                  onChange={(event) => updateProfile('secretLine', event.target.value)}
                  className="w-full px-3 py-2 text-sm font-mono-tabular bg-transparent border border-[var(--line-strong)] focus:border-[var(--ink)] focus:outline-none"
                />
              </label>
            </>
          )}

          {tab === 'entries' && (
            <div className="space-y-6">
              <div className="space-y-3 pb-6 border-b border-[var(--line)]">
                <p className="text-xs text-[var(--ink-muted)]">Add an index entry</p>
                <input
                  type="text"
                  value={newEntryTitle}
                  placeholder="Title"
                  onChange={(event) => setNewEntryTitle(event.target.value)}
                  className="w-full px-3 py-2 text-sm bg-transparent border border-[var(--line-strong)] focus:border-[var(--ink)] focus:outline-none"
                />
                <div className="grid grid-cols-2 gap-3">
                  <select
                    value={newEntryCategory}
                    onChange={(event) =>
                      setNewEntryCategory(event.target.value as EntryCategory)
                    }
                    className="px-3 py-2 text-sm bg-[var(--bg)] border border-[var(--line-strong)] focus:border-[var(--ink)] focus:outline-none"
                  >
                    <option value="Code">Code</option>
                    <option value="Notes">Notes</option>
                    <option value="Objects">Objects</option>
                  </select>
                  <input
                    type="url"
                    value={newEntryUrl}
                    placeholder="https://… (optional)"
                    onChange={(event) => setNewEntryUrl(event.target.value)}
                    className="px-3 py-2 text-sm font-mono-tabular bg-transparent border border-[var(--line-strong)] focus:border-[var(--ink)] focus:outline-none"
                  />
                </div>
                <textarea
                  rows={2}
                  value={newEntrySummary}
                  placeholder="Short one-line description"
                  onChange={(event) => setNewEntrySummary(event.target.value)}
                  className="w-full px-3 py-2 text-sm bg-transparent border border-[var(--line-strong)] focus:border-[var(--ink)] focus:outline-none resize-none"
                />
                <button
                  type="button"
                  onClick={handleAddEntry}
                  disabled={!newEntryTitle.trim()}
                  className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium bg-[var(--ink)] text-[var(--bg)] disabled:opacity-40 hover:opacity-90 transition-opacity whitespace-nowrap shrink-0"
                >
                  <Plus className="w-3.5 h-3.5" strokeWidth={1.5} />
                  <span>Add entry</span>
                </button>
              </div>

              <ul className="divide-y divide-[var(--line)]">
                {draft.entries.map((entry) => (
                  <li key={entry.id} className="py-3 flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <p className="text-sm font-medium truncate">{entry.title}</p>
                      <p className="text-xs text-[var(--ink-muted)] mt-0.5">
                        {entry.category} · {entry.year}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemoveEntry(entry.id)}
                      aria-label={`Remove ${entry.title}`}
                      className="inline-flex items-center justify-center w-8 h-8 text-[var(--ink-muted)] hover:text-[var(--accent)] transition-colors shrink-0"
                    >
                      <Trash2 className="w-4 h-4" strokeWidth={1.5} />
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {tab === 'notes' && (
            <div className="space-y-6">
              <div className="space-y-3 pb-6 border-b border-[var(--line)]">
                <p className="text-xs text-[var(--ink-muted)]">Add a dated field note</p>
                <textarea
                  rows={3}
                  value={newNoteText}
                  placeholder="One or two quiet sentences…"
                  onChange={(event) => setNewNoteText(event.target.value)}
                  className="w-full px-3 py-2 text-sm bg-transparent border border-[var(--line-strong)] focus:border-[var(--ink)] focus:outline-none resize-none"
                />
                <button
                  type="button"
                  onClick={handleAddNote}
                  disabled={!newNoteText.trim()}
                  className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium bg-[var(--ink)] text-[var(--bg)] disabled:opacity-40 hover:opacity-90 transition-opacity whitespace-nowrap shrink-0"
                >
                  <Plus className="w-3.5 h-3.5" strokeWidth={1.5} />
                  <span>Add note</span>
                </button>
              </div>

              <ul className="divide-y divide-[var(--line)]">
                {draft.notes.map((note) => (
                  <li key={note.id} className="py-3 flex items-start justify-between gap-4">
                    <div className="min-w-0 space-y-1">
                      <p className="text-xs font-mono-tabular text-[var(--ink-muted)]">
                        {note.date}
                      </p>
                      <p className="text-sm leading-relaxed">{note.text}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemoveNote(note.id)}
                      aria-label={`Remove note from ${note.date}`}
                      className="inline-flex items-center justify-center w-8 h-8 text-[var(--ink-muted)] hover:text-[var(--accent)] transition-colors shrink-0"
                    >
                      <Trash2 className="w-4 h-4" strokeWidth={1.5} />
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-4 border-t border-[var(--line)] shrink-0">
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={handleExport}
              className="inline-flex items-center gap-1.5 text-xs text-[var(--ink-muted)] hover:text-[var(--ink)] transition-colors whitespace-nowrap shrink-0"
            >
              <Download className="w-3.5 h-3.5" strokeWidth={1.5} />
              <span>Export</span>
            </button>
            <button
              type="button"
              onClick={handleDownloadMark}
              className="inline-flex items-center gap-1.5 text-xs text-[var(--ink-muted)] hover:text-[var(--ink)] transition-colors whitespace-nowrap shrink-0"
            >
              <span>Mark SVG</span>
            </button>
            <button
              type="button"
              onClick={() => {
                onReset();
                onClose();
              }}
              className="inline-flex items-center gap-1.5 text-xs text-[var(--ink-muted)] hover:text-[var(--accent)] transition-colors whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" strokeWidth={1.5} />
              <span>Reset</span>
            </button>
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs text-[var(--ink-muted)] hover:text-[var(--ink)] transition-colors whitespace-nowrap shrink-0"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSave}
              className="px-4 py-2 text-xs font-medium bg-[var(--ink)] text-[var(--bg)] hover:opacity-90 transition-opacity whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
            >
              Save changes
            </button>
          </div>
        </div>
      </aside>
    </div>
  );
}
