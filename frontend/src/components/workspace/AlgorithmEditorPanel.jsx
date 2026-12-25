import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  Braces,
  CheckCircle2,
  Code2,
  FileText,
  Sparkles,
} from 'lucide-react';
import { ALGORITHMS } from '../../data/sampleData';
import { algorithmApi } from '../../services/api';
import {
  AUTOCOMPLETE_ITEMS,
  countAstNodes,
  highlightLine,
  parsePseudocodeLocal,
} from '../../utils/pseudocodeParser';
import { ClayBadge, ClayButton, ClayCard, ClayPanel } from '../ui';

const TOKEN_COLORS = {
  keyword: 'text-[#b794ff] font-semibold',
  fn: 'text-[#67e8f9]',
  number: 'text-[#fbbf24]',
  string: 'text-[#6ee7b7]',
  operator: 'text-[#fda4af]',
  comment: 'text-[#6f7a94] italic',
  ident: 'text-[#eef1f8]',
  plain: 'text-[#a6b0c7]',
};

export function AlgorithmEditorPanel({
  algorithm,
  onSelectAlgorithm,
  promptText,
  onPromptChange,
  onApply,
  onAstChange,
  onExecuteCode,
  activeLine = null,
}) {
  const [mode, setMode] = useState('pseudocode'); // 'pseudocode' | 'prompt' | 'ast'
  const [code, setCode] = useState(algorithm.pseudocode);
  const [parseSource, setParseSource] = useState('local'); // 'local' | 'api'
  const [apiResult, setApiResult] = useState(null);
  const [isSyncing, setIsSyncing] = useState(false);

  // Autocomplete state
  const [suggestions, setSuggestions] = useState([]);
  const [activeSuggestion, setActiveSuggestion] = useState(0);
  const [cursorWordStart, setCursorWordStart] = useState(0);

  const textareaRef = useRef(null);
  const highlightRef = useRef(null);

  // Reset code when algorithm template changes
  useEffect(() => {
    setCode(algorithm.pseudocode);
    setApiResult(null);
    setParseSource('local');
  }, [algorithm]);

  // Live local parse
  const localResult = useMemo(() => parsePseudocodeLocal(code), [code]);
  const activeResult = parseSource === 'api' && apiResult ? apiResult : localResult;

  useEffect(() => {
    if (onAstChange) onAstChange(activeResult);
  }, [activeResult, onAstChange]);

  const lines = useMemo(() => code.split('\n'), [code]);
  const errorLines = useMemo(() => {
    const map = new Map();
    for (const d of activeResult.diagnostics || []) {
      const prev = map.get(d.line);
      if (!prev || d.severity === 'error') {
        map.set(d.line, d.severity);
      }
    }
    return map;
  }, [activeResult.diagnostics]);

  const errorCount = (activeResult.diagnostics || []).filter(
    (d) => d.severity === 'error'
  ).length;
  const warningCount = (activeResult.diagnostics || []).filter(
    (d) => d.severity === 'warning'
  ).length;
  const astNodeCount = useMemo(
    () => countAstNodes(activeResult.ast),
    [activeResult.ast]
  );

  const syncScroll = (e) => {
    if (highlightRef.current) {
      highlightRef.current.scrollTop = e.target.scrollTop;
      highlightRef.current.scrollLeft = e.target.scrollLeft;
    }
  };

  const updateSuggestions = (value, caretPos, force = false) => {
    const before = value.slice(0, caretPos);
    const match = before.match(/([a-zA-Z_][a-zA-Z0-9_]*)$/);
    const prefix = match ? match[1] : '';

    if (!force && prefix.length < 1) {
      setSuggestions([]);
      return;
    }

    const dynamicItems = [
      ...(localResult.symbols?.variables || []).map((v) => ({
        label: v,
        kind: 'variable',
        insert: v,
      })),
      ...(localResult.symbols?.functions || []).map((f) => ({
        label: f.name,
        kind: 'function',
        insert: `${f.name}()`,
      })),
    ];

    const seen = new Set();
    const pool = [...AUTOCOMPLETE_ITEMS, ...dynamicItems].filter((item) => {
      if (seen.has(item.label)) return false;
      seen.add(item.label);
      return true;
    });

    const filtered = prefix
      ? pool.filter(
          (item) =>
            item.label.toLowerCase().startsWith(prefix.toLowerCase()) &&
            item.label !== prefix
        )
      : pool;

    setCursorWordStart(caretPos - prefix.length);
    setSuggestions(filtered.slice(0, 7));
    setActiveSuggestion(0);
  };

  const acceptSuggestion = (item) => {
    const ta = textareaRef.current;
    if (!ta) return;
    const caret = ta.selectionStart;
    const nextCode = code.slice(0, cursorWordStart) + item.insert + code.slice(caret);
    setCode(nextCode);
    setParseSource('local');
    setSuggestions([]);

    const nextCaret = cursorWordStart + item.insert.length;
    requestAnimationFrame(() => {
      ta.focus();
      ta.setSelectionRange(nextCaret, nextCaret);
    });
  };

  const handleCodeChange = (e) => {
    const val = e.target.value;
    setCode(val);
    setParseSource('local');
    updateSuggestions(val, e.target.selectionStart, false);
  };

  const handleKeyDown = (e) => {
    if (e.ctrlKey && e.code === 'Space') {
      e.preventDefault();
      updateSuggestions(code, e.target.selectionStart, true);
      return;
    }

    if (suggestions.length > 0) {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveSuggestion((prev) => (prev + 1) % suggestions.length);
        return;
      }
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveSuggestion((prev) =>
          (prev - 1 + suggestions.length) % suggestions.length
        );
        return;
      }
      if (e.key === 'Tab' || e.key === 'Enter') {
        e.preventDefault();
        acceptSuggestion(suggestions[activeSuggestion]);
        return;
      }
      if (e.key === 'Escape') {
        e.preventDefault();
        setSuggestions([]);
        return;
      }
    }

    if (e.key === 'Tab') {
      e.preventDefault();
      const start = e.target.selectionStart;
      const end = e.target.selectionEnd;
      const next = `${code.slice(0, start)}    ${code.slice(end)}`;
      setCode(next);
      setParseSource('local');
      requestAnimationFrame(() => {
        if (textareaRef.current) {
          textareaRef.current.setSelectionRange(start + 4, start + 4);
        }
      });
    }
  };

  const jumpToLine = (lineNum) => {
    setMode('pseudocode');
    requestAnimationFrame(() => {
      const ta = textareaRef.current;
      if (!ta) return;
      const split = code.split('\n');
      let pos = 0;
      for (let i = 0; i < Math.min(lineNum - 1, split.length); i++) {
        pos += split[i].length + 1;
      }
      ta.focus();
      ta.setSelectionRange(pos, pos);
    });
  };

  const handleValidateAndParse = async () => {
    setIsSyncing(true);
    try {
      const res = await algorithmApi.parse(code);
      setApiResult(res);
      setParseSource('api');
    } catch {
      setParseSource('local');
    } finally {
      setIsSyncing(false);
    }
    if (onApply) onApply();
  };

  return (
    <ClayCard elevated className="flex h-full flex-col gap-4 p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-clay-accent" />
          <h3 className="text-sm font-bold text-clay-text">
            Algorithm Editor &amp; AST Parser
          </h3>
        </div>

        <ClayPanel className="flex items-center gap-1 p-1 rounded-full">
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
            Code
          </button>
          <button
            type="button"
            onClick={() => setMode('ast')}
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-semibold transition-all ${
              mode === 'ast'
                ? 'clay-button-accent'
                : 'text-clay-muted hover:text-clay-text'
            }`}
          >
            <Braces className="h-3 w-3" />
            AST
          </button>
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
        </ClayPanel>
      </div>

      {/* Algorithm Preset Picker */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5">
          {ALGORITHMS.map((alg) => {
            const active = alg.id === algorithm.id;
            return (
              <button
                key={alg.id}
                type="button"
                onClick={() => onSelectAlgorithm(alg.id)}
                className={`rounded-full px-3 py-1 text-xs font-semibold transition-all border ${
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
        <span className="text-[10px] font-mono text-clay-subtle hidden sm:inline">
          Ctrl+Space for autocomplete
        </span>
      </div>

      {/* Main Editor / AST / Prompt Surface */}
      {mode === 'pseudocode' && (
        <div className="relative flex-1 min-h-[210px]">
          <ClayPanel className="relative flex h-full min-h-[210px] max-h-[280px] overflow-hidden font-mono text-xs leading-6">
            {/* Line Number Gutter */}
            <div className="select-none border-r border-white/5 bg-black/20 px-3 py-3 text-right text-[11px] text-clay-subtle overflow-hidden">
              {lines.map((_, idx) => {
                const lineNum = idx + 1;
                const sev = errorLines.get(lineNum);
                const isExec = activeLine === lineNum;
                return (
                  <div
                    key={lineNum}
                    className={`leading-6 ${
                      isExec
                        ? 'text-clay-cyan font-bold'
                        : sev === 'error'
                          ? 'text-clay-rose font-bold'
                          : sev === 'warning'
                            ? 'text-clay-amber'
                            : ''
                    }`}
                  >
                    {isExec ? `▸${lineNum}` : lineNum}
                  </div>
                );
              })}
            </div>

            {/* Highlighted Layer + Transparent Input */}
            <div className="relative flex-1 overflow-hidden">
              <pre
                ref={highlightRef}
                aria-hidden="true"
                className="pointer-events-none m-0 h-full w-full overflow-hidden whitespace-pre p-3 font-mono text-xs leading-6"
              >
                {lines.map((line, idx) => {
                  const lineNum = idx + 1;
                  const sev = errorLines.get(lineNum);
                  const isExec = activeLine === lineNum;
                  const tokens = highlightLine(line);
                  return (
                    <div
                      key={idx}
                      className={`min-h-[24px] ${
                        isExec
                          ? 'bg-clay-accent/25 border-l-2 border-clay-cyan pl-1.5 -ml-1.5 rounded-r'
                          : sev === 'error'
                            ? 'bg-clay-rose/10 rounded'
                            : sev === 'warning'
                              ? 'bg-clay-amber/5 rounded'
                              : ''
                      }`}
                    >
                      {tokens.length === 0 ? (
                        '\u00A0'
                      ) : (
                        tokens.map((tok, tIdx) => (
                          <span key={tIdx} className={TOKEN_COLORS[tok.type]}>
                            {tok.text}
                          </span>
                        ))
                      )}
                    </div>
                  );
                })}
              </pre>

              <textarea
                ref={textareaRef}
                value={code}
                onChange={handleCodeChange}
                onKeyDown={handleKeyDown}
                onScroll={syncScroll}
                onBlur={() => setTimeout(() => setSuggestions([]), 150)}
                spellCheck={false}
                autoCapitalize="off"
                autoComplete="off"
                className="absolute inset-0 h-full w-full resize-none overflow-auto whitespace-pre bg-transparent p-3 font-mono text-xs leading-6 text-transparent caret-[#a599ff] focus:outline-none selection:bg-clay-accent/35"
              />
            </div>
          </ClayPanel>

          {/* Autocomplete Dropdown */}
          {suggestions.length > 0 && (
            <div className="clay-surface absolute left-14 top-12 z-30 w-64 overflow-hidden rounded-clay-sm p-1.5 border border-clay-border-strong">
              {suggestions.map((item, idx) => (
                <button
                  key={item.label}
                  type="button"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    acceptSuggestion(item);
                  }}
                  className={`flex w-full items-center justify-between rounded-lg px-3 py-1.5 text-left text-xs font-mono transition-colors ${
                    idx === activeSuggestion
                      ? 'bg-clay-accent/30 text-white'
                      : 'text-clay-muted hover:bg-white/5 hover:text-clay-text'
                  }`}
                >
                  <span>{item.label}</span>
                  <span className="text-[10px] text-clay-subtle">{item.kind}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {mode === 'ast' && (
        <ClayPanel className="flex flex-col gap-3 p-4 min-h-[210px] max-h-[280px] overflow-auto">
          <div className="flex flex-wrap items-center gap-2 text-[11px]">
            <ClayBadge tone="accent">Nodes: {astNodeCount}</ClayBadge>
            <ClayBadge tone="cyan">
              Functions: {activeResult.symbols?.functions?.length || 0}
            </ClayBadge>
            <ClayBadge tone="emerald">
              Variables: {activeResult.symbols?.variables?.length || 0}
            </ClayBadge>
            <ClayBadge tone="neutral">
              Source: {parseSource === 'api' ? 'FastAPI' : 'Local'}
            </ClayBadge>
          </div>
          <pre className="m-0 font-mono text-[11px] leading-relaxed text-[#b9c6e4] whitespace-pre-wrap">
            {JSON.stringify(activeResult.ast, null, 2)}
          </pre>
        </ClayPanel>
      )}

      {mode === 'prompt' && (
        <textarea
          value={promptText}
          onChange={(e) => onPromptChange(e.target.value)}
          rows={8}
          placeholder="Describe your algorithm or constraints..."
          className="clay-inset w-full flex-1 min-h-[210px] resize-none p-4 text-xs leading-relaxed text-clay-text placeholder:text-clay-subtle focus:outline-none focus:ring-2 focus:ring-clay-accent/50"
        />
      )}

      {/* Diagnostics Feed */}
      {(activeResult.diagnostics || []).length > 0 && (
        <ClayPanel className="max-h-24 overflow-y-auto p-2.5 flex flex-col gap-1.5">
          {activeResult.diagnostics.map((d, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => jumpToLine(d.line)}
              className="flex items-start gap-2 rounded-lg px-2 py-1 text-left text-[11px] hover:bg-white/5 transition-colors"
            >
              {d.severity === 'error' ? (
                <AlertCircle className="h-3.5 w-3.5 shrink-0 text-clay-rose mt-0.5" />
              ) : (
                <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-clay-amber mt-0.5" />
              )}
              <span className="font-mono text-clay-subtle shrink-0">
                L{d.line}:{d.column}
              </span>
              <span
                className={
                  d.severity === 'error' ? 'text-[#fda4b4]' : 'text-[#fde18a]'
                }
              >
                {d.message}
              </span>
            </button>
          ))}
        </ClayPanel>
      )}

      {/* Status Footer */}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
        <div className="flex flex-wrap items-center gap-2">
          {errorCount === 0 ? (
            <ClayBadge tone="emerald">
              <CheckCircle2 className="h-3 w-3" />
              Valid AST ({astNodeCount} nodes)
            </ClayBadge>
          ) : (
            <ClayBadge tone="rose">
              <AlertCircle className="h-3 w-3" />
              {errorCount} error{errorCount > 1 ? 's' : ''}
            </ClayBadge>
          )}
          {warningCount > 0 && (
            <ClayBadge tone="amber">
              {warningCount} warning{warningCount > 1 ? 's' : ''}
            </ClayBadge>
          )}
        </div>
        <div className="flex items-center gap-2">
          {onExecuteCode && (
            <ClayButton
              variant="ghost"
              size="sm"
              onClick={() => onExecuteCode(code, activeResult.ast)}
              disabled={isSyncing || errorCount > 0}
            >
              Run Engine
            </ClayButton>
          )}
          <ClayButton
            variant="accent"
            size="sm"
            onClick={handleValidateAndParse}
            disabled={isSyncing}
          >
            {isSyncing ? 'Parsing...' : 'Validate & Parse'}
          </ClayButton>
        </div>
      </div>
    </ClayCard>
  );
}
