import { useState } from 'react';
import { Code2, FileText, Sparkles } from 'lucide-react';
import { ALGORITHMS } from '../../data/sampleData';
import { ClayBadge, ClayButton, ClayCard, ClayPanel } from '../ui';

export function AlgorithmEditorPanel({
  algorithm,
  onSelectAlgorithm,
  promptText,
  onPromptChange,
  onApply,
}) {
  const [mode, setMode] = useState('prompt'); // 'prompt' | 'pseudocode'

  return (
    <ClayCard elevated className="flex h-full flex-col gap-4 p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-clay-accent" />
          <h3 className="text-sm font-bold text-clay-text">
            Algorithm Input &amp; Editor
          </h3>
        </div>

        <ClayPanel className="flex items-center gap-1 p-1 rounded-full">
          <button
            type="button"
            onClick={() => setMode('prompt')}
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-semibold transition-all ${
              mode === 'prompt'
                ? 'clay-button-accent'
                : 'text-clay-muted hover:text-clay-text'
            }`}
          >
            <FileText className="h-3 w-3" />
            Spec
          </button>
          <button
            type="button"
            onClick={() => setMode('pseudocode')}
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-semibold transition-all ${
              mode === 'pseudocode'
                ? 'clay-button-accent'
                : 'text-clay-muted hover:text-clay-text'
            }`}
          >
            <Code2 className="h-3 w-3" />
            Pseudocode
          </button>
        </ClayPanel>
      </div>

      {/* Algorithm Preset Picker */}
      <div className="flex flex-wrap gap-2">
        {ALGORITHMS.map((alg) => {
          const active = alg.id === algorithm.id;
          return (
            <button
              key={alg.id}
              type="button"
              onClick={() => onSelectAlgorithm(alg.id)}
              className={`rounded-full px-3 py-1.5 text-xs font-semibold transition-all border ${
                active
                  ? 'clay-button-accent border-white/20'
                  : 'bg-clay-inset border-white/5 text-clay-muted hover:text-clay-text hover:border-clay-border-strong'
              }`}
            >
              {alg.name}
            </button>
          );
        })}
      </div>

      {/* Editor Area */}
      {mode === 'prompt' ? (
        <textarea
          value={promptText}
          onChange={(e) => onPromptChange(e.target.value)}
          rows={5}
          placeholder="Describe your algorithm or constraints..."
          className="clay-inset w-full flex-1 resize-none p-4 text-xs leading-relaxed text-clay-text placeholder:text-clay-subtle focus:outline-none focus:ring-2 focus:ring-clay-accent/50"
        />
      ) : (
        <ClayPanel className="flex-1 overflow-x-auto p-4 font-mono text-xs leading-relaxed text-[#b9c6e4]">
          <pre className="m-0 whitespace-pre-wrap">{algorithm.pseudocode}</pre>
        </ClayPanel>
      )}

      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
        <div className="flex items-center gap-2">
          <ClayBadge tone="cyan">{algorithm.timeComplexity}</ClayBadge>
          <ClayBadge tone="neutral">{algorithm.spaceComplexity}</ClayBadge>
        </div>
        <ClayButton variant="accent" size="sm" onClick={onApply}>
          Rebuild Trace
        </ClayButton>
      </div>
    </ClayCard>
  );
}
