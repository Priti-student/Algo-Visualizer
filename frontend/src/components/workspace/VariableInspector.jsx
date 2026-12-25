import { motion, AnimatePresence } from 'framer-motion';
import { Cpu, Layers } from 'lucide-react';
import { ClayBadge, ClayCard, ClayPanel } from '../ui';

function formatValue(val) {
  if (Array.isArray(val)) return `[${val.join(', ')}]`;
  if (val && typeof val === 'object') return JSON.stringify(val);
  if (val === null || val === undefined) return 'null';
  return String(val);
}

export function VariableInspector({
  variables = {},
  callStack = [],
  activeLine = null,
}) {
  const entries = Object.entries(variables);

  return (
    <ClayCard elevated className="flex h-full flex-col gap-4 p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Cpu className="h-4 w-4 text-clay-cyan" />
          <div>
            <h3 className="text-sm font-bold text-clay-text">
              Variable Inspector
            </h3>
            <p className="text-[11px] text-clay-subtle">
              Live memory state synced to current trace step
            </p>
          </div>
        </div>
        {activeLine !== null && (
          <ClayBadge tone="accent">Line {activeLine}</ClayBadge>
        )}
      </div>

      {/* Call Stack */}
      <div className="flex flex-col gap-1.5">
        <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-clay-subtle">
          <Layers className="h-3 w-3" />
          Call Stack
        </div>
        <ClayPanel className="flex flex-wrap gap-1.5 p-2.5 min-h-[38px]">
          {callStack && callStack.length > 0 ? (
            callStack.map((frame, i) => (
              <ClayBadge
                key={`${frame}-${i}`}
                tone={i === callStack.length - 1 ? 'cyan' : 'neutral'}
              >
                {frame}()
              </ClayBadge>
            ))
          ) : (
            <span className="font-mono text-[11px] text-clay-subtle px-1">
              global scope
            </span>
          )}
        </ClayPanel>
      </div>

      {/* Variables Table */}
      <ClayPanel className="flex-1 overflow-auto p-3 max-h-[210px]">
        {entries.length === 0 ? (
          <p className="p-2 text-center font-mono text-[11px] text-clay-subtle">
            No variables initialized at this step.
          </p>
        ) : (
          <div className="flex flex-col gap-1.5">
            <AnimatePresence initial={false}>
              {entries.map(([name, value]) => (
                <motion.div
                  key={name}
                  layout
                  initial={{ opacity: 0, x: -6 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.18 }}
                  className="flex items-center justify-between gap-3 rounded-lg bg-clay-surface/70 border border-white/5 px-3 py-2 font-mono text-xs"
                >
                  <span className="font-semibold text-[#c5beff] shrink-0">
                    {name}
                  </span>
                  <span className="truncate text-right text-clay-cyan">
                    {formatValue(value)}
                  </span>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </ClayPanel>
    </ClayCard>
  );
}
