import { useState } from 'react';
import { Check, CheckCircle2, Copy, Sparkles, Terminal, AlertCircle } from 'lucide-react';
import { ClayBadge, ClayButton, ClayCard, ClayPanel } from '../ui';

const LANGUAGES = [
  { id: 'python', label: 'Python' },
  { id: 'cpp', label: 'C++' },
  { id: 'java', label: 'Java' },
  { id: 'javascript', label: 'JavaScript' },
];

export function GeneratedCodePanel({ algorithm, aiResult = null, onGenerateAI, isGenerating = false }) {
  const [lang, setLang] = useState('python');
  const [copied, setCopied] = useState(false);

  const code =
    aiResult?.code?.[lang] ||
    algorithm.code?.[lang] ||
    '// Code preview unavailable';
  const lines = code.split('\n');
  const validation = aiResult?.validation?.[lang];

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
              {aiResult
                ? `${aiResult.algorithmName} · ${aiResult.timeComplexity} · ${aiResult.provider}`
                : `Reference implementation for ${algorithm.name}`}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {validation && (
            <ClayBadge tone={validation.valid ? 'emerald' : 'rose'}>
              {validation.valid ? (
                <>
                  <CheckCircle2 className="h-3 w-3" />
                  Validated
                </>
              ) : (
                <>
                  <AlertCircle className="h-3 w-3" />
                  Syntax Issue
                </>
              )}
            </ClayBadge>
          )}
          {onGenerateAI && (
            <ClayButton
              variant="accent"
              size="sm"
              onClick={onGenerateAI}
              disabled={isGenerating}
            >
              <Sparkles className="h-3.5 w-3.5" />
              {isGenerating ? 'Generating...' : 'AI Generate'}
            </ClayButton>
          )}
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
      </div>

      {aiResult?.explanation && (
        <ClayPanel className="p-3.5 text-xs leading-relaxed text-clay-muted flex flex-wrap items-center justify-between gap-2">
          <span>{aiResult.explanation}</span>
          {aiResult.recommendedDataStructure && (
            <ClayBadge tone="cyan">
              Recommended: {aiResult.recommendedDataStructure}
            </ClayBadge>
          )}
        </ClayPanel>
      )}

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
      <ClayPanel className="flex-1 overflow-auto p-4 font-mono text-xs leading-6 max-h-[360px]">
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
