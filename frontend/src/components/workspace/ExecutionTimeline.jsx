import { History } from 'lucide-react';
import { ClayBadge, ClayCard, ClayPanel } from '../ui';

const EVENT_TONES = {
  COMPARE: 'amber',
  SWAP: 'rose',
  INSERT: 'emerald',
  DELETE: 'rose',
  PUSH: 'cyan',
  POP: 'amber',
  TRAVERSE: 'accent',
  ASSIGN: 'neutral',
  CALL: 'cyan',
  RETURN: 'emerald',
  DONE: 'emerald',
  START: 'neutral',
};

export function ExecutionTimeline({ steps = [], currentIndex = 0, onSelectStep }) {
  const windowStart = Math.max(0, currentIndex - 6);
  const windowEnd = Math.min(steps.length, windowStart + 18);
  const visible = steps.slice(windowStart, windowEnd);

  return (
    <ClayCard elevated className="flex flex-col gap-3 p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <History className="h-4 w-4 text-clay-accent" />
          <div>
            <h3 className="text-sm font-bold text-clay-text">
              Execution Timeline
            </h3>
            <p className="text-[11px] text-clay-subtle">
              Click any event to jump forward or reverse-step through the trace
            </p>
          </div>
        </div>
        <ClayBadge tone="neutral">
          Showing {windowStart + 1}–{windowEnd} of {steps.length}
        </ClayBadge>
      </div>

      <ClayPanel className="flex gap-2 overflow-x-auto p-3">
        {visible.map((step, offset) => {
          const idx = windowStart + offset;
          const isCurrent = idx === currentIndex;
          const eventType = step.event || 'STEP';
          const tone = EVENT_TONES[eventType] || 'neutral';
          return (
            <button
              key={idx}
              type="button"
              onClick={() => onSelectStep(idx)}
              className={`flex shrink-0 flex-col items-start gap-1 rounded-clay-sm border px-3 py-2 text-left transition-all ${
                isCurrent
                  ? 'clay-button-accent border-white/25 scale-[1.02]'
                  : 'bg-clay-surface/70 border-white/5 hover:border-clay-border-strong'
              }`}
            >
              <div className="flex items-center gap-2">
                <span className="font-mono text-[10px] opacity-80">
                  #{idx + 1}
                </span>
                <ClayBadge tone={isCurrent ? 'accent' : tone} className="px-2 py-0 text-[9px]">
                  {eventType}
                </ClayBadge>
              </div>
              <span
                className={`max-w-[150px] truncate text-[10px] ${
                  isCurrent ? 'text-white/95' : 'text-clay-muted'
                }`}
              >
                {step.message}
              </span>
            </button>
          );
        })}
      </ClayPanel>
    </ClayCard>
  );
}
