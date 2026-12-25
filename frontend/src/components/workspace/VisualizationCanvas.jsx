import { motion } from 'framer-motion';
import { Activity } from 'lucide-react';
import { ClayBadge, ClayCard, ClayPanel } from '../ui';

function getStateColor(index, step) {
  if (step.found === index) {
    return {
      bg: 'linear-gradient(180deg, #6ee7b7, #059669)',
      fill: '#10b981',
      stroke: '#6ee7b7',
      shadow: '0 0 22px rgba(52,211,153,0.55), inset 1px 1px 2px rgba(255,255,255,0.4)',
    };
  }
  if (step.swapping?.includes(index)) {
    return {
      bg: 'linear-gradient(180deg, #fda4af, #e11d48)',
      fill: '#e11d48',
      stroke: '#fda4af',
      shadow: '0 0 20px rgba(251,113,133,0.5), inset 1px 1px 2px rgba(255,255,255,0.35)',
    };
  }
  if (step.pivot === index) {
    return {
      bg: 'linear-gradient(180deg, #7dd3fc, #0284c7)',
      fill: '#0284c7',
      stroke: '#7dd3fc',
      shadow: '0 0 18px rgba(56,189,248,0.45), inset 1px 1px 2px rgba(255,255,255,0.35)',
    };
  }
  if (step.comparing?.includes(index)) {
    return {
      bg: 'linear-gradient(180deg, #fde68a, #d97706)',
      fill: '#d97706',
      stroke: '#fde68a',
      shadow: '0 0 18px rgba(251,191,36,0.42), inset 1px 1px 2px rgba(255,255,255,0.35)',
    };
  }
  if (step.sorted?.includes(index)) {
    return {
      bg: 'linear-gradient(180deg, #6ee7b7, #10b981)',
      fill: '#059669',
      stroke: '#6ee7b7',
      shadow: '0 0 14px rgba(52,211,153,0.28), inset 1px 1px 2px rgba(255,255,255,0.3)',
    };
  }
  return {
    bg: 'linear-gradient(180deg, #988bfb, #5d4bd6)',
    fill: '#3c4663',
    stroke: '#7c6cf8',
    shadow: 'inset 1px 1px 2px rgba(255,255,255,0.25), 0 6px 14px rgba(6,8,13,0.5)',
  };
}

function LinkedListSVGView({ arr, step }) {
  const shown = arr.slice(0, 10);
  const gap = 82;
  const width = Math.max(420, shown.length * gap + 80);
  return (
    <div className="w-full overflow-x-auto">
      <svg viewBox={`0 0 ${width} 180`} className="h-60 w-full min-w-[420px]">
        <defs>
          <marker
            id="clay-arrow"
            markerWidth="8"
            markerHeight="8"
            refX="6"
            refY="4"
            orient="auto"
          >
            <path d="M0,0 L8,4 L0,8 Z" fill="#38bdf8" />
          </marker>
        </defs>
        {shown.map((val, idx) => {
          const x = 48 + idx * gap;
          const y = 90;
          const colors = getStateColor(idx, step);
          return (
            <g key={idx}>
              {idx < shown.length - 1 && (
                <motion.line
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  x1={x + 26}
                  y1={y}
                  x2={x + gap - 30}
                  y2={y}
                  stroke="#38bdf8"
                  strokeWidth="2.5"
                  markerEnd="url(#clay-arrow)"
                />
              )}
              <motion.rect
                layout
                initial={{ scale: 0.85, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: 'spring', stiffness: 280, damping: 22 }}
                x={x - 24}
                y={y - 24}
                width="48"
                height="48"
                rx="14"
                fill={colors.fill}
                stroke={colors.stroke}
                strokeWidth="2"
              />
              <text
                x={x}
                y={y + 5}
                textAnchor="middle"
                fill="#eef1f8"
                fontSize="13"
                fontWeight="700"
                fontFamily="JetBrains Mono, monospace"
              >
                {val}
              </text>
              <text
                x={x}
                y={y + 44}
                textAnchor="middle"
                fill="#6f7a94"
                fontSize="10"
                fontFamily="JetBrains Mono, monospace"
              >
                [{idx}]
              </text>
              {idx === 0 && (
                <text
                  x={x}
                  y={y - 38}
                  textAnchor="middle"
                  fill="#67e8f9"
                  fontSize="10"
                  fontWeight="700"
                >
                  HEAD
                </text>
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
}

function BinaryTreeSVGView({ arr, step }) {
  const shown = arr.slice(0, 15);
  const positions = shown.map((_, idx) => {
    const level = Math.floor(Math.log2(idx + 1));
    const levelStart = Math.pow(2, level) - 1;
    const indexInLevel = idx - levelStart;
    const slots = Math.pow(2, level);
    const x = ((indexInLevel + 0.5) / slots) * 640;
    const y = 48 + level * 68;
    return { x, y };
  });

  return (
    <svg viewBox="0 0 640 280" className="h-64 sm:h-72 w-full">
      {shown.map((_, idx) => {
        if (idx === 0) return null;
        const parent = Math.floor((idx - 1) / 2);
        return (
          <motion.line
            key={`edge-${idx}`}
            x1={positions[parent].x}
            y1={positions[parent].y}
            x2={positions[idx].x}
            y2={positions[idx].y}
            stroke="rgba(166,176,199,0.35)"
            strokeWidth="2"
          />
        );
      })}
      {shown.map((val, idx) => {
        const colors = getStateColor(idx, step);
        return (
          <g key={`node-${idx}`}>
            <motion.circle
              layout
              cx={positions[idx].x}
              cy={positions[idx].y}
              r="19"
              fill={colors.fill}
              stroke={colors.stroke}
              strokeWidth="2.5"
              initial={{ scale: 0.7 }}
              animate={{ scale: step.pivot === idx || step.comparing?.includes(idx) ? 1.15 : 1 }}
              transition={{ type: 'spring', stiffness: 300, damping: 20 }}
            />
            <text
              x={positions[idx].x}
              y={positions[idx].y + 4}
              textAnchor="middle"
              fill="#eef1f8"
              fontSize="11"
              fontWeight="700"
              fontFamily="JetBrains Mono, monospace"
            >
              {val}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

function GraphSVGView({ arr, step }) {
  const shown = arr.slice(0, 10);
  const cx = 320;
  const cy = 140;
  const r = 98;
  const nodes = shown.map((val, idx) => {
    const angle = (idx / Math.max(1, shown.length)) * Math.PI * 2 - Math.PI / 2;
    return {
      val,
      idx,
      x: cx + Math.cos(angle) * r,
      y: cy + Math.sin(angle) * r,
    };
  });

  return (
    <svg viewBox="0 0 640 280" className="h-64 sm:h-72 w-full">
      {nodes.map((n, i) => {
        const next = nodes[(i + 1) % nodes.length];
        const chord = nodes[(i + 2) % nodes.length];
        return (
          <g key={`edges-${i}`}>
            <line
              x1={n.x}
              y1={n.y}
              x2={next.x}
              y2={next.y}
              stroke="rgba(56,189,248,0.45)"
              strokeWidth="2"
            />
            {i % 2 === 0 && nodes.length > 3 && (
              <line
                x1={n.x}
                y1={n.y}
                x2={chord.x}
                y2={chord.y}
                stroke="rgba(166,176,199,0.2)"
                strokeWidth="1.5"
                strokeDasharray="4 4"
              />
            )}
          </g>
        );
      })}
      {nodes.map((n) => {
        const colors = getStateColor(n.idx, step);
        return (
          <g key={`gnode-${n.idx}`}>
            <motion.circle
              cx={n.x}
              cy={n.y}
              r="21"
              fill={colors.fill}
              stroke={colors.stroke}
              strokeWidth="2.5"
              animate={{ scale: step.pivot === n.idx || step.swapping?.includes(n.idx) ? 1.18 : 1 }}
              transition={{ type: 'spring', stiffness: 300, damping: 20 }}
            />
            <text
              x={n.x}
              y={n.y + 4}
              textAnchor="middle"
              fill="#eef1f8"
              fontSize="11"
              fontWeight="700"
              fontFamily="JetBrains Mono, monospace"
            >
              {n.val}
            </text>
          </g>
        );
      })}
    </svg>
  );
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
              {algorithm.name} · Structure:{' '}
              <span className="capitalize text-clay-cyan">{dataStructure}</span>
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

      <ClayPanel className="relative flex min-h-[290px] w-full items-center justify-center p-5 sm:p-6 overflow-hidden">
        {dataStructure === 'linked-list' ? (
          <LinkedListSVGView arr={arr} step={currentStep} />
        ) : dataStructure === 'binary-tree' ? (
          <BinaryTreeSVGView arr={arr} step={currentStep} />
        ) : dataStructure === 'graph' ? (
          <GraphSVGView arr={arr} step={currentStep} />
        ) : dataStructure === 'stack' ? (
          <div className="flex flex-col-reverse items-center gap-2 max-h-64 overflow-y-auto py-2">
            {arr.slice(0, 10).map((value, idx) => {
              const colors = getStateColor(idx, currentStep);
              return (
                <motion.div
                  key={`${idx}-${value}`}
                  layout
                  initial={{ y: -20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  className="flex w-48 items-center justify-between rounded-clay-sm border border-white/15 px-4 py-2 font-mono text-xs font-bold text-white"
                  style={{ background: colors.bg, boxShadow: colors.shadow }}
                >
                  <span>{value}</span>
                  <span className="text-[9px] opacity-80">
                    {idx === arr.slice(0, 10).length - 1 ? 'TOP' : `[${idx}]`}
                  </span>
                </motion.div>
              );
            })}
          </div>
        ) : dataStructure === 'queue' ? (
          <div className="flex flex-wrap items-center justify-center gap-2">
            <ClayBadge tone="emerald">FRONT</ClayBadge>
            {arr.slice(0, 12).map((value, idx) => {
              const colors = getStateColor(idx, currentStep);
              return (
                <motion.div
                  key={`${idx}-${value}`}
                  layout
                  initial={{ x: 24, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  className="flex h-12 min-w-[48px] items-center justify-center rounded-clay-sm border border-white/15 px-3 font-mono text-xs font-bold text-white"
                  style={{ background: colors.bg, boxShadow: colors.shadow }}
                >
                  {value}
                </motion.div>
              );
            })}
            <ClayBadge tone="amber">REAR</ClayBadge>
          </div>
        ) : (
          <div className="flex h-64 sm:h-72 w-full items-end justify-between gap-1.5 sm:gap-2">
            {arr.map((value, idx) => {
              const pct = Math.max(10, Math.round((value / maxVal) * 100));
              const colors = getStateColor(idx, currentStep);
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
                    style={{ background: colors.bg, boxShadow: colors.shadow }}
                  />
                  {showLabel && (
                    <span className="font-mono text-[9px] text-clay-subtle">
                      {idx}
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </ClayPanel>
    </ClayCard>
  );
}
