import {useEffect, useMemo, useState} from 'react';
import {Check, Copy, Download, Search, X} from 'lucide-react';

const SCRIPT_URL = '/scripts/mt4-manager.pine';

const SPEC_ROWS = [
  {
    label: 'Templates',
    value:
      'T1 (EMA 10/50/144/169 + TMA) · T2 (EMA 10 + SMA 33/60/200/400) · T3 (EMA 10/50, SMA 33 + TMA) · T4 (EMA 21/8)',
  },
  {
    label: 'PO3 Candles',
    value:
      'Configurable HTF (M / H / D / W) with forming and previous OHLC reference lines',
  },
  {
    label: 'Oscillator',
    value:
      'Inline Fisher Transform + RSI(5) dotted + optional RSI(14), auto-scale anchored below price',
  },
  {
    label: 'Sessions',
    value:
      'Asia, Europe, New York boxes in CST or New York time with hour-shift offset',
  },
  {
    label: 'TMA Bands',
    value:
      'Centered triangular moving average with inner / outer ATR multiples and live edge',
  },
  {
    label: 'Snapshot',
    value:
      'Freezes MAs, sessions, PO3 candles, and bands at any selected historical timestamp',
  },
];

export function PineScriptView() {
  const [source, setSource] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let active = true;
    fetch(SCRIPT_URL)
      .then((res) => {
        if (!res.ok) throw new Error('Could not load script.');
        return res.text();
      })
      .then((text) => {
        if (!active) return;
        setSource(text);
        setLoading(false);
      })
      .catch(() => {
        if (!active) return;
        setError('Unable to load mt4-manager.pine.');
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const allLines = useMemo(
    () => (source ? source.split(/\r?\n/) : []),
    [source]
  );

  const visibleLines = useMemo(() => {
    const trimmed = query.trim().toLowerCase();
    if (!trimmed) {
      return allLines.map((text, idx) => ({num: idx + 1, text}));
    }
    return allLines
      .map((text, idx) => ({num: idx + 1, text}))
      .filter((line) => line.text.toLowerCase().includes(trimmed));
  }, [allLines, query]);

  const handleCopy = async () => {
    if (!source) return;
    try {
      await navigator.clipboard.writeText(source);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  const handleDownload = () => {
    if (!source) return;
    const blob = new Blob([source], {type: 'text/plain;charset=utf-8'});
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'mt4-manager.pine';
    anchor.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-10">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6">
        <div className="space-y-2">
          <h1 className="font-display text-4xl sm:text-5xl font-normal tracking-tight text-[var(--ink)]">
            mt4-manager.pine
          </h1>
          <p className="text-xs font-mono-tabular text-[var(--ink-muted)]">
            Pine Script v6
            {allLines.length > 0 ? ` · ${allLines.length} lines` : ''} ·
            TradingView overlay indicator
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => void handleCopy()}
            disabled={!source}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium bg-[var(--ink)] text-[var(--bg)] hover:opacity-88 disabled:opacity-40 transition-opacity whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5" strokeWidth={1.5} />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" strokeWidth={1.5} />
                <span>Copy script</span>
              </>
            )}
          </button>
          <button
            type="button"
            onClick={handleDownload}
            disabled={!source}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-mono-tabular text-[var(--ink)] border border-[var(--line-strong)] hover:border-[var(--ink)] disabled:opacity-40 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
          >
            <Download className="w-3.5 h-3.5" strokeWidth={1.5} />
            <span>Download .pine</span>
          </button>
        </div>
      </div>

      <dl className="border-t border-[var(--line)] divide-y divide-[var(--line)]">
        {SPEC_ROWS.map((row) => (
          <div
            key={row.label}
            className="py-3.5 grid grid-cols-1 sm:grid-cols-12 gap-1.5 sm:gap-6 text-xs"
          >
            <dt className="sm:col-span-3 font-mono-tabular text-[var(--ink-muted)]">
              {row.label}
            </dt>
            <dd className="sm:col-span-9 text-[var(--ink)] leading-relaxed">
              {row.value}
            </dd>
          </div>
        ))}
      </dl>

      <div className="border border-[var(--line)] bg-[var(--surface)]">
        <div className="px-4 py-2.5 border-b border-[var(--line)] flex flex-wrap items-center justify-between gap-3">
          <span className="text-xs font-mono-tabular text-[var(--ink-muted)]">
            public/scripts/mt4-manager.pine
            {query.trim()
              ? ` · ${visibleLines.length} matching lines`
              : allLines.length > 0
                ? ` · ${allLines.length} lines`
                : ''}
          </span>

          <div className="flex items-center gap-2 border-b border-[var(--line-strong)] focus-within:border-[var(--ink)] px-1 py-0.5 min-w-[180px]">
            <Search
              className="w-3.5 h-3.5 text-[var(--ink-muted)] shrink-0"
              strokeWidth={1.5}
              aria-hidden="true"
            />
            <input
              type="text"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Filter lines…"
              aria-label="Filter Pine Script source lines"
              className="w-full bg-transparent text-xs font-mono-tabular text-[var(--ink)] placeholder:text-[var(--ink-muted)]/60 focus:outline-none"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Clear filter"
                className="text-[var(--ink-muted)] hover:text-[var(--ink)] transition-colors"
              >
                <X className="w-3.5 h-3.5" strokeWidth={1.5} />
              </button>
            )}
          </div>
        </div>

        <div className="max-h-[560px] overflow-auto">
          {loading && (
            <p className="p-5 text-xs font-mono-tabular text-[var(--ink-muted)]">
              Loading…
            </p>
          )}
          {error && (
            <p className="p-5 text-xs font-mono-tabular text-[var(--accent)]">
              {error}
            </p>
          )}
          {!loading && !error && visibleLines.length === 0 && (
            <p className="p-5 text-xs font-mono-tabular text-[var(--ink-muted)]">
              No lines match &ldquo;{query}&rdquo;.
            </p>
          )}
          {!loading && !error && visibleLines.length > 0 && (
            <pre className="py-3 text-[11px] sm:text-xs font-mono-tabular leading-[1.65] text-[var(--ink)]">
              <code>
                {visibleLines.map((line) => (
                  <span
                    key={line.num}
                    className="flex hover:bg-black/5 dark:hover:bg-white/[0.03] px-4"
                  >
                    <span className="w-10 pr-4 text-right select-none text-[var(--ink-muted)]/70 shrink-0">
                      {line.num}
                    </span>
                    <span className="whitespace-pre">{line.text || ' '}</span>
                  </span>
                ))}
              </code>
            </pre>
          )}
        </div>
      </div>
    </div>
  );
}
