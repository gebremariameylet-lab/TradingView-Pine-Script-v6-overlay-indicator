import {useEffect, useRef, useState} from 'react';
import {CornerDownLeft} from 'lucide-react';

interface QuietPromptProps {
  githubUsername: string;
  onNavigate: (sectionId: string) => void;
  onSetTheme: (mode: 'dark' | 'light') => void;
  onOpenCustomize: () => void;
  onOpenReadme: () => void;
}

export function QuietPrompt({
  githubUsername,
  onNavigate,
  onSetTheme,
  onOpenCustomize,
  onOpenReadme,
}: QuietPromptProps) {
  const [value, setValue] = useState('');
  const [response, setResponse] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handleShortcut = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const isEditing =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable);
      if (isEditing) return;

      if (event.key === '/') {
        event.preventDefault();
        inputRef.current?.focus();
      } else if (event.shiftKey && event.key.toLowerCase() === 'e') {
        event.preventDefault();
        onOpenCustomize();
      }
    };
    window.addEventListener('keydown', handleShortcut);
    return () => window.removeEventListener('keydown', handleShortcut);
  }, [onOpenCustomize]);

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const command = value.trim().toLowerCase();
    setValue('');
    if (!command) return;

    switch (command) {
      case 'help':
      case '?':
        setResponse('script · log · readme · github · light · dark · edit');
        break;
      case 'script':
      case 'pine':
      case 'mt4':
        onNavigate('pine');
        setResponse('');
        break;
      case 'log':
      case 'notes':
        onNavigate('log');
        setResponse('');
        break;
      case 'readme':
        onOpenReadme();
        setResponse('');
        break;
      case 'github':
        if (githubUsername.trim()) {
          onNavigate('code');
          setResponse('');
        } else {
          setResponse('no github handle set (type "edit").');
        }
        break;
      case 'light':
      case 'paper':
        onSetTheme('light');
        setResponse('');
        break;
      case 'dark':
      case 'night':
        onSetTheme('dark');
        setResponse('');
        break;
      case 'edit':
        onOpenCustomize();
        setResponse('');
        break;
      case 'clear':
        setResponse('');
        break;
      default:
        setResponse('unknown command. try "help".');
        break;
    }
  };

  return (
    <div className="space-y-2 w-full max-w-xs">
      <form
        onSubmit={handleSubmit}
        className="flex items-center gap-2 border-b border-[var(--line)] focus-within:border-[var(--ink-muted)] transition-colors py-1.5"
      >
        <label htmlFor="quiet-prompt-input" className="sr-only">
          Command input
        </label>
        <span
          className="text-xs font-mono-tabular text-[var(--ink-muted)] select-none"
          aria-hidden="true"
        >
          $
        </span>
        <input
          ref={inputRef}
          id="quiet-prompt-input"
          type="text"
          value={value}
          onChange={(event) => setValue(event.target.value)}
          placeholder="help"
          aria-label="Command"
          autoComplete="off"
          spellCheck={false}
          className="w-full bg-transparent text-xs font-mono-tabular text-[var(--ink)] placeholder:text-[var(--ink-muted)]/60 focus:outline-none"
        />
        {value.trim().length > 0 && (
          <button
            type="submit"
            aria-label="Run command"
            className="inline-flex items-center justify-center w-6 h-6 text-[var(--ink-muted)] hover:text-[var(--ink)] transition-colors shrink-0"
          >
            <CornerDownLeft className="w-3.5 h-3.5" strokeWidth={1.5} />
          </button>
        )}
      </form>
      {response && (
        <p className="text-xs font-mono-tabular text-[var(--ink-muted)]" aria-live="polite">
          {response}
        </p>
      )}
    </div>
  );
}
