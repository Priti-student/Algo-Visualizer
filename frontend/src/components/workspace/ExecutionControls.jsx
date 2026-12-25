import {
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  RotateCcw,
} from 'lucide-react';
import { ClayBadge, ClayButton, ClayCard, ClayPanel } from '../ui';

export function ExecutionControls({
  isPlaying,
  onTogglePlay,
  onStepBack,
  onStepForward,
  onReset,
  stepIndex,
  totalSteps,
  onSeek,
  comparisons = 0,
  swaps = 0,
  statusMessage = '',
}) {
  const maxIndex = Math.max(0, totalSteps - 1);
  const progress = maxIndex > 0 ? Math.round((stepIndex / maxIndex) * 100) : 0;

  return (
    <ClayCard elevated className="flex flex-col gap-4 p-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2.5">
          <ClayButton
            variant="ghost"
            size="sm"
            onClick={onStepBack}
            disabled={stepIndex <= 0}
            aria-label="Step backward"
          >
            <ChevronLeft className="h-4 w-4" />
            Back
          </ClayButton>

          <ClayButton
            variant="accent"
            size="md"
            onClick={onTogglePlay}
            className="min-w-[120px]"
          >
            {isPlaying ? (
              <>
                <Pause className="h-4 w-4" />
                Pause
              </>
            ) : (
              <>
                <Play className="h-4 w-4" />
                {stepIndex >= maxIndex ? 'Replay' : 'Play'}
              </>
            )}
          </ClayButton>

          <ClayButton
            variant="ghost"
            size="sm"
            onClick={onStepForward}
            disabled={stepIndex >= maxIndex}
            aria-label="Step forward"
          >
            Step
            <ChevronRight className="h-4 w-4" />
          </ClayButton>

          <ClayButton
            variant="ghost"
            size="sm"
            onClick={onReset}
            aria-label="Reset trace"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </ClayButton>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <ClayBadge tone="accent">
            Step {stepIndex + 1} / {Math.max(1, totalSteps)}
          </ClayBadge>
          <ClayBadge tone="amber">Comparisons: {comparisons}</ClayBadge>
          <ClayBadge tone="rose">Swaps: {swaps}</ClayBadge>
        </div>
      </div>

      {/* Scrubber Bar */}
      <ClayPanel className="flex items-center gap-3 px-4 py-2.5 rounded-full">
        <input
          type="range"
          min={0}
          max={maxIndex}
          value={stepIndex}
          onChange={(e) => onSeek(Number(e.target.value))}
          aria-label="Timeline scrubber"
          className="h-1.5 flex-1 cursor-pointer appearance-none rounded-full bg-clay-surface-elevated accent-[#7c6cf8]"
        />
        <span className="font-mono text-xs font-semibold text-clay-cyan w-10 text-right">
          {progress}%
        </span>
      </ClayPanel>

      <p className="text-xs text-clay-muted">
        <span className="font-semibold text-clay-text">Trace: </span>
        {statusMessage || 'Ready to execute.'}
      </p>
    </ClayCard>
  );
}
