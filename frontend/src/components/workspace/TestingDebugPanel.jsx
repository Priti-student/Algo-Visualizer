import { useState } from 'react';
import {
  AlertTriangle,
  Bug,
  CheckCircle2,
  FlaskConical,
  Play,
  XCircle,
} from 'lucide-react';
import { testingApi } from '../../services/api';
import { ClayBadge, ClayButton, ClayCard, ClayPanel } from '../ui';

export function TestingDebugPanel({ algorithm }) {
  const [report, setReport] = useState(null);
  const [running, setRunning] = useState(false);
  const [error, setError] = useState('');

  const handleRunTests = async () => {
    setRunning(true);
    setError('');
    try {
      const algorithmType =
        algorithm.category?.toLowerCase() === 'searching' ? 'search' : 'sort';
      const data = await testingApi.runSuite({
        code: algorithm.pseudocode,
        algorithmType,
        maxSteps: 600,
      });
      setReport(data);
    } catch (err) {
      setError(
        err instanceof Error
          ? 'Could not reach testing backend. Start FastAPI server to run real execution tests.'
          : 'Test execution failed.'
      );
    } finally {
      setRunning(false);
    }
  };

  return (
    <ClayCard elevated className="flex flex-col gap-4 p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <FlaskConical className="h-4 w-4 text-clay-amber" />
          <div>
            <h3 className="text-sm font-bold text-clay-text">
              Debugging &amp; Automated Testing
            </h3>
            <p className="text-[11px] text-clay-subtle">
              Executes real normal, empty, duplicate &amp; edge cases on the Python engine
            </p>
          </div>
        </div>

        <ClayButton
          variant="accent"
          size="sm"
          onClick={handleRunTests}
          disabled={running}
        >
          <Play className="h-3.5 w-3.5" />
          {running ? 'Running Suite...' : 'Run Automated Tests'}
        </ClayButton>
      </div>

      {error && (
        <ClayPanel className="flex items-center gap-2 p-3 text-xs text-clay-rose">
          <Bug className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </ClayPanel>
      )}

      {report && (
        <div className="flex flex-col gap-4">
          {/* Summary Badges */}
          <div className="flex flex-wrap items-center gap-2">
            <ClayBadge tone={report.failed === 0 ? 'emerald' : 'rose'} dot>
              {report.passed} / {report.total} Passed
            </ClayBadge>
            {report.failed > 0 && (
              <ClayBadge tone="rose">{report.failed} Failed</ClayBadge>
            )}
            <ClayBadge tone="cyan">
              Time: {report.complexity?.timeComplexity}
            </ClayBadge>
            <ClayBadge tone="accent">
              Space: {report.complexity?.spaceComplexity}
            </ClayBadge>
            {report.complexity?.hasRecursion && (
              <ClayBadge tone="amber">Recursive</ClayBadge>
            )}
          </div>

          {/* Results Table */}
          <div className="overflow-x-auto">
            <table className="w-full border-separate border-spacing-y-2 text-left text-xs">
              <thead>
                <tr className="text-[10px] font-semibold uppercase tracking-wider text-clay-subtle">
                  <th className="px-3 py-1">Case</th>
                  <th className="px-3 py-1">Input</th>
                  <th className="px-3 py-1">Expected</th>
                  <th className="px-3 py-1">Actual</th>
                  <th className="px-3 py-1">Result</th>
                  <th className="px-3 py-1 hidden md:table-cell">Steps</th>
                </tr>
              </thead>
              <tbody>
                {(report.results || []).map((tc) => (
                  <tr key={tc.id} className="clay-inset">
                    <td className="rounded-l-clay-sm px-3 py-2.5 font-semibold capitalize text-clay-text">
                      {tc.category}
                    </td>
                    <td className="px-3 py-2.5 font-mono text-[11px] text-clay-muted">
                      {JSON.stringify(tc.inputs)}
                    </td>
                    <td className="px-3 py-2.5 font-mono text-[11px] text-clay-cyan">
                      {JSON.stringify(tc.expected)}
                    </td>
                    <td className="px-3 py-2.5 font-mono text-[11px] text-clay-text">
                      {tc.actual === null ? 'ERROR' : JSON.stringify(tc.actual)}
                    </td>
                    <td className="px-3 py-2.5">
                      <ClayBadge tone={tc.passed ? 'emerald' : 'rose'}>
                        {tc.passed ? (
                          <>
                            <CheckCircle2 className="h-3 w-3" />
                            Pass
                          </>
                        ) : (
                          <>
                            <XCircle className="h-3 w-3" />
                            Fail
                          </>
                        )}
                      </ClayBadge>
                    </td>
                    <td className="hidden md:table-cell rounded-r-clay-sm px-3 py-2.5 font-mono text-[11px] text-clay-subtle">
                      {tc.stats?.steps ?? 0}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Suggestions & Warnings */}
          {(report.suggestions || []).length > 0 && (
            <ClayPanel className="flex flex-col gap-1.5 p-3.5">
              <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-clay-amber">
                <AlertTriangle className="h-3 w-3" />
                Boundary Analysis &amp; Suggestions
              </div>
              {report.suggestions.map((msg, idx) => (
                <p key={idx} className="text-xs text-clay-muted leading-relaxed">
                  • {msg}
                </p>
              ))}
            </ClayPanel>
          )}
        </div>
      )}
    </ClayCard>
  );
}
