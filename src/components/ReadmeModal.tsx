import {useEffect, useState} from 'react';
import {Check, Copy, X} from 'lucide-react';

interface ReadmeModalProps {
  open: boolean;
  name: string;
  githubUsername: string;
  onClose: () => void;
}

export function ReadmeModal({
  open,
  name,
  githubUsername,
  onClose,
}: ReadmeModalProps) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const cleanUser = githubUsername.trim().replace(/^@/, '') || 'gebremariameylet-lab';
  const markdown = `<p align="left">
  <img src="./slit-mark.svg" width="24" height="24" alt="${name}" />
</p>

### ${name}

\`9.03° N, 38.74° E\` · \`2023—2024\`

- [mt4-manager.pine](https://github.com/${cleanUser}/mt4-manager/blob/main/public/scripts/mt4-manager.pine) — TradingView Pine Script v6 overlay (MAs, PO3, Fisher+RSI, sessions, TMA bands, snapshot)
`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(markdown);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4 animate-quiet-enter"
      role="dialog"
      aria-modal="true"
      aria-labelledby="readme-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl bg-[var(--bg)] text-[var(--ink)] border border-[var(--line-strong)] p-6 sm:p-8 space-y-5"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 pb-4 border-b border-[var(--line)]">
          <h2 id="readme-title" className="text-sm font-mono-tabular text-[var(--ink)]">
            README.md
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close README dialog"
            className="inline-flex items-center justify-center w-8 h-8 text-[var(--ink-muted)] hover:text-[var(--ink)] transition-colors"
          >
            <X className="w-4 h-4" strokeWidth={1.5} />
          </button>
        </div>

        <pre className="p-4 bg-[var(--surface)] border border-[var(--line)] text-xs font-mono-tabular leading-relaxed overflow-x-auto text-[var(--ink)]">
          {markdown}
        </pre>

        <div className="flex items-center justify-between gap-4 pt-2">
          <span className="text-xs font-mono-tabular text-[var(--ink-muted)]">
            For github.com/{cleanUser}/{cleanUser}
          </span>
          <button
            type="button"
            onClick={() => void handleCopy()}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium bg-[var(--ink)] text-[var(--bg)] hover:opacity-88 transition-opacity whitespace-nowrap shrink-0"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5" strokeWidth={1.5} />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" strokeWidth={1.5} />
                <span>Copy markdown</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
