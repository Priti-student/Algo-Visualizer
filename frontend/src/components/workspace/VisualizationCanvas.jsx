import { motion } from 'framer-motion';
import { Activity } from 'lucide-react';
import { ClayBadge, ClayCard, ClayPanel } from '../ui';

function getBarStyle(index, step) {
  if (step.found === index) {
    return {
      background: 'linear-gradient(180deg, #6ee7b7, #059669)',
      shadow: '0 0 22px rgba(52,211,153,0.55), inset 1px 1px 2px rgba(255,255,255,0.4)',
    };
  }
  if (step.swapping?.includes(index)) {
    return {
      background: 'linear-gradient(180deg, #fda4af, #e11d48)',
      shadow: '0 0 20px rgba(251,113,133,0.5), inset 1px 1px 2px rgba(255,255,255,0.35)',
    };
  }
  if (step.pivot === index) {
    return {
      background: 'linear-gradient(180deg, #7dd3fc, #0284c7)',
      shadow: '0 0 18px rgba(56,189,248,0.45), inset 1px 1px 2px rgba(255,255,255,0.35)',
    };
  }
  if (step.comparing?.includes(index)) {
    return {
      background: 'linear-gradient(180deg, #fde68a, #d97706)',
      shadow: '0 0 18px rgba(251,191,36,0.42), inset 1px 1px 2px rgba(255,255,255,0.35)',
    };
  }
  if (step.sorted?.includes(index)) {
    return {
      background: 'linear-gradient(180deg, #6ee7b7, #10b981)',
      shadow: '0 0 14px rgba(52,211,153,0.28), inset 1px 1px 2px rgba(255,255,255,0.3)',
    };
  }
  return {
    background: 'linear-gradient(180deg, #988bfb, #5d4bd6)',
    shadow: 'inset 1px 1px 2px rgba(255,255,255,0.25), 0 6px 14px rgba(6,8,13,0.5)',
  };
}

export function VisualizationCanvas({ algorithm, dataStructure, currentStep }) {
  const arr = currentStep?.array || [];
  const maxVal = Math.max(10, ...arr);

  return (
    <ClayCard elevated className="flex flex-col gap-4 p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Activity className="h-4 w-4 text-clay-accent" />
          <div>
            <h3 className="text-sm font-bold text-clay-text">
              Visualization Workspace
            </h3>
            <p className="text-[11px] text-clay-subtle">
              {algorithm.name} · Structure: <span className="capitalize">{dataStructure}</span>
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-[11px]">
          <ClayBadge tone="accent" dot>Default</ClayBadge>
          <ClayBadge tone="amber" dot>Compare</ClayBadge>
          <ClayBadge tone="rose" dot>Swap</ClayBadge>
          <ClayBadge tone="cyan" dot>Pivot / Mid</ClayBadge>
          <ClayBadge tone="emerald" dot>Sorted / Found</ClayBadge>
        </div>
      </div>

      <ClayPanel className="relative flex h-72 sm:h-80 w-full items-end justify-between gap-1.5 sm:gap-2 p-5 sm:p-6 overflow-hidden">
        {arr.map((value, idx) => {
          const pct = Math.max(10, Math.round((value / maxVal) * 100));
          const style = getBarStyle(idx, currentStep);
          const showLabel = arr.length <= 20;

          return (
            <div
              key={idx}
              className="flex h-full flex-1 flex-col items-center justify-end gap-1.5 min-w-[10px]"
            >
              {showLabel && (
                <span className="font-mono text-[10px] font-semibold text-clay-muted">
                  {value}
                </span>
              )}
              <motion.div
                layout
                animate={{ height: `${pct}%` }}
                transition={{ type: 'spring', stiffness: 280, damping: 26 }}
                className="w-full rounded-t-xl border border-white/10"
                style={{
                  background: style.background,
                  boxShadow: style.shadow,
                }}
              />
              {showLabel && (
                <span className="font-mono text-[9px] text-clay-subtle">
                  {idx}
                </span>
              )}
            </div>
          );
        })}
      </ClayPanel>
    </ClayCard>
  );
}
