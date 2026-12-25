import { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Braces, Play, RotateCcw } from 'lucide-react';
import {
  applyDataStructureOperation,
  getDataStructureMeta,
  initDataStructure,
} from '../../utils/dataStructureLibrary';
import { ClayBadge, ClayButton, ClayCard, ClayInput, ClayPanel } from '../ui';
import { DataStructureSelector } from '../workspace/DataStructureSelector';

function StructureVisualizer({ state }) {
  if (!state) return null;

  if (state.type === 'array' || state.type === 'heap') {
    return (
      <div className="flex flex-wrap gap-3">
        {state.data.map((val, idx) => {
          const active = state.highlight?.includes(idx);
          return (
            <motion.div
              key={`${idx}-${val}`}
              layout
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className={`flex flex-col items-center gap-1`}
            >
              <div
                className={`flex h-14 w-14 items-center justify-center rounded-clay-sm font-mono text-sm font-bold border ${
                  active
                    ? 'clay-button-accent border-white/25'
                    : 'clay-surface-sm border-white/10 text-clay-text'
                }`}
              >
                {val}
              </div>
              <span className="font-mono text-[10px] text-clay-subtle">
                [{idx}]
              </span>
            </motion.div>
          );
        })}
      </div>
    );
  }

  if (state.type === 'linked-list') {
    return (
      <div className="flex flex-wrap items-center gap-2">
        {state.data.map((val, idx) => {
          const active = state.highlight?.includes(idx);
          return (
            <div key={`${idx}-${val}`} className="flex items-center gap-2">
              <motion.div
                layout
                className={`flex items-center gap-2 rounded-clay-sm border px-3.5 py-2.5 font-mono text-sm font-bold ${
                  active
                    ? 'clay-button-accent border-white/25'
                    : 'clay-surface-sm border-white/10 text-clay-text'
                }`}
              >
                <span>{val}</span>
                <span className="h-2 w-2 rounded-full bg-clay-cyan/80" />
              </motion.div>
              <ArrowRight className="h-4 w-4 text-clay-subtle" />
            </div>
          );
        })}
        <span className="rounded-full bg-clay-surface px-3 py-1 font-mono text-xs text-clay-subtle">
          null
        </span>
      </div>
    );
  }

  if (state.type === 'stack') {
    return (
      <div className="flex flex-col-reverse items-center gap-2">
        {state.data.map((val, idx) => {
          const isTop = idx === state.data.length - 1;
          return (
            <motion.div
              key={`${idx}-${val}`}
              layout
              className={`flex w-44 items-center justify-between rounded-clay-sm border px-4 py-2.5 font-mono text-sm font-bold ${
                isTop
                  ? 'clay-button-accent border-white/25'
                  : 'clay-surface-sm border-white/10 text-clay-text'
              }`}
            >
              <span>{val}</span>
              <span className="text-[10px] font-sans uppercase opacity-75">
                {isTop ? 'TOP' : `#${idx}`}
              </span>
            </motion.div>
          );
        })}
      </div>
    );
  }

  if (state.type === 'queue') {
    return (
      <div className="flex flex-wrap items-center gap-2">
        <ClayBadge tone="emerald">FRONT</ClayBadge>
        {state.data.map((val, idx) => (
          <motion.div
            key={`${idx}-${val}`}
            layout
            className={`flex h-12 min-w-[52px] items-center justify-center rounded-clay-sm border px-3 font-mono text-sm font-bold ${
              idx === 0
                ? 'clay-button-accent border-white/25'
                : 'clay-surface-sm border-white/10 text-clay-text'
            }`}
          >
            {val}
          </motion.div>
        ))}
        <ClayBadge tone="amber">REAR</ClayBadge>
      </div>
    );
  }

  if (state.type === 'hash-map') {
    const entries = Object.entries(state.data || {});
    return (
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
        {entries.map(([k, v]) => {
          const active = state.highlight?.includes(k);
          return (
            <div
              key={k}
              className={`flex items-center justify-between rounded-clay-sm border px-4 py-3 font-mono text-xs ${
                active
                  ? 'clay-button-accent border-white/25'
                  : 'clay-surface-sm border-white/10'
              }`}
            >
              <span className="font-bold">{k}</span>
              <span className={active ? 'text-white' : 'text-clay-cyan'}>
                {String(v)}
              </span>
            </div>
          );
        })}
      </div>
    );
  }

  if (state.type === 'binary-tree') {
    return (
      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap gap-2">
          <ClayBadge tone="cyan">Inorder:</ClayBadge>
          {(state.inorder || []).map((val) => {
            const active = state.highlight?.includes(val);
            return (
              <span
                key={val}
                className={`rounded-full px-3 py-1 font-mono text-xs font-bold border ${
                  active
                    ? 'clay-button-accent border-white/20'
                    : 'bg-clay-surface border-white/10 text-clay-text'
                }`}
              >
                {val}
              </span>
            );
          })}
        </div>
        <pre className="m-0 font-mono text-[11px] leading-relaxed text-[#b9c6e4] overflow-x-auto">
          {JSON.stringify(state.root, null, 2)}
        </pre>
      </div>
    );
  }

  if (state.type === 'graph') {
    return (
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {(state.vertices || []).map((v) => {
          const active = state.highlight?.includes(v);
          const edges = state.adjacency?.[v] || [];
          return (
            <div
              key={v}
              className={`rounded-clay-sm border p-3.5 ${
                active
                  ? 'clay-button-accent border-white/25'
                  : 'clay-surface-sm border-white/10'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="font-mono text-sm font-bold">Vertex {v}</span>
                <span className="text-[10px] opacity-80">{edges.length} edges</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {edges.length === 0 ? (
                  <span className="text-[11px] opacity-60">Isolated</span>
                ) : (
                  edges.map((e, i) => (
                    <span
                      key={`${e.to}-${i}`}
                      className="rounded-full bg-black/25 px-2.5 py-0.5 font-mono text-[11px]"
                    >
                      → {e.to} (w:{e.weight})
                    </span>
                  ))
                )}
              </div>
            </div>
          );
        })}
      </div>
    );
  }

  // Trie
  return (
    <div className="flex flex-wrap gap-2">
      {(state.words || []).map((word) => {
        const active = state.highlight?.includes(word);
        return (
          <span
            key={word}
            className={`rounded-full px-3.5 py-1.5 font-mono text-xs font-bold border ${
              active
                ? 'clay-button-accent border-white/25'
                : 'clay-surface-sm border-white/10 text-clay-text'
            }`}
          >
            {word}
          </span>
        );
      })}
    </div>
  );
}

export function DataStructureLab() {
  const [selectedId, setSelectedId] = useState('array');
  const meta = getDataStructureMeta(selectedId);
  const [rawInput, setRawInput] = useState(meta.defaultInput);
  const [state, setState] = useState(() => initDataStructure('array', meta.defaultInput));
  const [selectedOpId, setSelectedOpId] = useState(meta.operations[0].id);
  const [argValues, setArgValues] = useState({});
  const [history, setHistory] = useState(() => [initDataStructure('array', meta.defaultInput).message]);
  const [showSnapshot, setShowSnapshot] = useState(false);

  const selectedOp =
    meta.operations.find((op) => op.id === selectedOpId) || meta.operations[0];

  const handleSelectDS = (dsId) => {
    const nextMeta = getDataStructureMeta(dsId);
    const nextState = initDataStructure(dsId, nextMeta.defaultInput);
    setSelectedId(dsId);
    setRawInput(nextMeta.defaultInput);
    setState(nextState);
    setSelectedOpId(nextMeta.operations[0].id);
    setArgValues({});
    setHistory([nextState.message]);
  };

  const handleInitialize = () => {
    const nextState = initDataStructure(selectedId, rawInput);
    setState(nextState);
    setHistory((prev) => [nextState.message, ...prev.slice(0, 7)]);
  };

  const handleRunOperation = () => {
    const nextState = applyDataStructureOperation(
      selectedId,
      state,
      selectedOp.id,
      argValues
    );
    setState(nextState);
    setHistory((prev) => [nextState.message, ...prev.slice(0, 7)]);
  };

  return (
    <div className="flex flex-col gap-6">
      <DataStructureSelector selectedId={selectedId} onSelect={handleSelectDS} />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Init + Operation Controls */}
        <ClayCard elevated className="flex flex-col gap-5 p-5 xl:col-span-5">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-clay-text">{meta.name}</h3>
              <p className="text-xs text-clay-subtle">{meta.shortDesc}</p>
            </div>
            <ClayBadge tone={meta.accent}>{meta.badge}</ClayBadge>
          </div>

          <div className="flex flex-col gap-2">
            <ClayInput
              id="ds-init-input"
              label="Initialize with Custom Values"
              value={rawInput}
              onChange={(e) => setRawInput(e.target.value)}
              placeholder={meta.inputPlaceholder}
            />
            <div className="flex gap-2">
              <ClayButton variant="ghost" size="sm" onClick={handleInitialize}>
                <RotateCcw className="h-3.5 w-3.5" />
                Initialize
              </ClayButton>
            </div>
          </div>

          <div className="flex flex-col gap-3">
            <span className="text-[11px] font-medium uppercase tracking-wider text-clay-subtle">
              Operations
            </span>
            <div className="flex flex-wrap gap-2">
              {meta.operations.map((op) => (
                <button
                  key={op.id}
                  type="button"
                  onClick={() => {
                    setSelectedOpId(op.id);
                    setArgValues({});
                  }}
                  className={`rounded-full px-3 py-1.5 text-xs font-semibold border transition-all ${
                    selectedOp.id === op.id
                      ? 'clay-button-accent border-white/20'
                      : 'bg-clay-inset border-white/5 text-clay-muted hover:text-clay-text'
                  }`}
                >
                  {op.label}
                  <span className="ml-1.5 font-mono text-[10px] opacity-75">
                    {op.complexity}
                  </span>
                </button>
              ))}
            </div>

            {selectedOp.args.length > 0 && (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {selectedOp.args.map((arg) => (
                  <ClayInput
                    key={arg.name}
                    id={`op-arg-${arg.name}`}
                    label={arg.label}
                    type={arg.type}
                    value={argValues[arg.name] ?? ''}
                    placeholder={arg.placeholder}
                    onChange={(e) =>
                      setArgValues((prev) => ({
                        ...prev,
                        [arg.name]: e.target.value,
                      }))
                    }
                  />
                ))}
              </div>
            )}

            <ClayButton variant="accent" size="md" onClick={handleRunOperation}>
              <Play className="h-4 w-4" />
              Run {selectedOp.label}
            </ClayButton>
          </div>
        </ClayCard>

        {/* Visual Representation + Snapshot Inspector */}
        <ClayCard elevated className="flex flex-col gap-4 p-5 xl:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold text-clay-text">
                Internal Representation
              </h3>
              <p className="text-xs text-clay-subtle">
                Size: {state.size} · {state.message}
              </p>
            </div>
            <ClayButton
              variant="ghost"
              size="sm"
              onClick={() => setShowSnapshot((s) => !s)}
            >
              <Braces className="h-3.5 w-3.5" />
              {showSnapshot ? 'Visual View' : 'Snapshot JSON'}
            </ClayButton>
          </div>

          <ClayPanel className="min-h-[220px] max-h-[340px] overflow-auto p-5">
            {showSnapshot ? (
              <pre className="m-0 font-mono text-[11px] leading-relaxed text-[#b9c6e4] whitespace-pre-wrap">
                {JSON.stringify(state, null, 2)}
              </pre>
            ) : (
              <StructureVisualizer state={state} />
            )}
          </ClayPanel>

          <div className="flex flex-col gap-1.5">
            <span className="text-[11px] font-medium uppercase tracking-wider text-clay-subtle">
              Operation Log
            </span>
            <ClayPanel className="max-h-28 overflow-y-auto p-3 font-mono text-[11px] text-clay-muted space-y-1">
              {history.map((entry, idx) => (
                <div key={idx} className={idx === 0 ? 'text-clay-cyan' : 'opacity-70'}>
                  {idx === 0 ? '› ' : '  '}
                  {entry}
                </div>
              ))}
            </ClayPanel>
          </div>
        </ClayCard>
      </div>
    </div>
  );
}
