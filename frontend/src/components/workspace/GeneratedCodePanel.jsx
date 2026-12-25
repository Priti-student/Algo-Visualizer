import { useState } from 'react';
import { Check, Copy, Terminal } from 'lucide-react';
import { ClayButton, ClayCard, ClayPanel } from '../ui';

const LANGUAGES = [
  { id: 'python', label: 'Python' },
  { id: 'javascript', label: 'JavaScript' },
  { id: 'cpp', label: 'C++' },
  { id: 'java', label: 'Java' },
];

export function GeneratedCodePanel({ algorithm }) {
  const [lang, setLang] = useState('python');
  const [copied, setCopied] = useState(false);

  const code = algorithm.code?.[lang] || '// Code preview unavailable';
  const lines = code.split('\n');

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <ClayCard elevated className="flex h-full flex-col gap-4 p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Terminal className="h-4 w-4 text-clay-emerald" />
          <div>
            <h3 className="text-sm font-bold text-clay-text">
              Generated Code Panel
            </h3>
            <p className="text-[11px] text-clay-subtle">
              Clean reference implementation for {algorithm.name}
            </p>
          </div>
        </div>

        <ClayButton variant="ghost" size="sm" onClick={handleCopy}>
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5 text-clay-emerald" />
              Copied
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" />
              Copy
            </>
          )}
        </ClayButton>
      </div>

      {/* Language Tabs */}
      <ClayPanel className="inline-flex flex-wrap gap-1 p-1 rounded-full self-start">
        {LANGUAGES.map((l) => (
          <button
            key={l.id}
            type="button"
            onClick={() => setLang(l.id)}
            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all ${
              lang === l.id
                ? 'clay-button-accent'
                : 'text-clay-muted hover:text-clay-text'
            }`}
          >
            {l.label}
          </button>
        ))}
      </ClayPanel>

      {/* Code Block with Line Numbers */}
      <ClayPanel className="flex-1 overflow-auto p-4 font-mono text-xs leading-6">
        <pre className="m-0">
          {lines.map((line, i) => (
            <div key={i} className="flex gap-4">
              <span className="w-6 shrink-0 select-none text-right text-clay-subtle/70">
                {i + 1}
              </span>
              <code className="text-[#c8d4f0] whitespace-pre">{line}</code>
            </div>
          ))}
        </pre>
      </ClayPanel>
    </ClayCard>
  );
}
