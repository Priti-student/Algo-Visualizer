import { useEffect, useMemo, useState } from 'react';
import { ALGORITHMS } from '../../data/sampleData';
import { algorithmApi, aiApi } from '../../services/api';
import {
  generateAlgorithmSteps,
  generateDataset,
  parseCustomArray,
} from '../../utils/algorithmEngine';
import { AlgorithmEditorPanel } from './AlgorithmEditorPanel';
import { DataStructureSelector } from './DataStructureSelector';
import { ExecutionControls } from './ExecutionControls';
import { ExecutionTimeline } from './ExecutionTimeline';
import { GeneratedCodePanel } from './GeneratedCodePanel';
import { InputConfigPanel } from './InputConfigPanel';
import { TestingDebugPanel } from './TestingDebugPanel';
import { VariableInspector } from './VariableInspector';
import { VisualizationCanvas } from './VisualizationCanvas';

export function AlgorithmWorkspace({
  initialAlgorithmId = 'quick-sort',
  initialProject = null,
}) {
  const [algorithmId, setAlgorithmId] = useState(
    initialProject?.algorithmId || initialAlgorithmId
  );
  const [dataStructure, setDataStructure] = useState(
    initialProject?.dataStructure || 'array'
  );
  const [size, setSize] = useState(initialProject?.dataset?.length || 14);
  const [preset, setPreset] = useState('random');
  const [speed, setSpeed] = useState(5);
  const [dataset, setDataset] = useState(
    () => initialProject?.dataset || generateDataset(14, 'random')
  );
  const [customInput, setCustomInput] = useState(() =>
    (initialProject?.dataset || dataset).join(', ')
  );
  const [targetValue, setTargetValue] = useState(
    initialProject?.target !== undefined ? String(initialProject.target) : '63'
  );
  const [inputError, setInputError] = useState('');

  const algorithm = useMemo(
    () => ALGORITHMS.find((a) => a.id === algorithmId) || ALGORITHMS[0],
    [algorithmId]
  );

  const [promptText, setPromptText] = useState(algorithm.defaultPrompt);
  const [stepIndex, setStepIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [playDirection, setPlayDirection] = useState(1); // 1 = forward, -1 = reverse
  const [engineSteps, setEngineSteps] = useState(null);
  const [engineNotice, setEngineNotice] = useState('');
  const [aiResult, setAiResult] = useState(null);
  const [isGeneratingAI, setIsGeneratingAI] = useState(false);

  useEffect(() => {
    if (initialProject) {
      setAlgorithmId(initialProject.algorithmId);
      setDataStructure(initialProject.dataStructure || 'array');
      setDataset(initialProject.dataset);
      setSize(initialProject.dataset.length);
      setCustomInput(initialProject.dataset.join(', '));
      if (initialProject.target !== undefined) {
        setTargetValue(String(initialProject.target));
      }
      setStepIndex(0);
      setIsPlaying(false);
      setPlayDirection(1);
    }
  }, [initialProject]);

  useEffect(() => {
    setPromptText(algorithm.defaultPrompt);
    setStepIndex(0);
    setIsPlaying(false);
    setPlayDirection(1);
    setEngineSteps(null);
    setEngineNotice('');
  }, [algorithm]);

  const localSteps = useMemo(
    () =>
      generateAlgorithmSteps(
        algorithm.id,
        dataset,
        algorithm.id === 'binary-search' ? Number(targetValue) : null
      ).map((s) => ({
        ...s,
        event: s.swapping?.length
          ? 'SWAP'
          : s.found !== null
            ? 'DONE'
            : s.comparing?.length
              ? 'COMPARE'
              : s.pivot !== null
                ? 'TRAVERSE'
                : 'ASSIGN',
        line: s.swapping?.length ? 7 : s.comparing?.length ? 6 : 3,
        variables: {
          n: s.array.length,
          comparisons: s.comparisons,
          swaps: s.swaps,
          ...(s.pivot !== null ? { pivot: s.pivot } : {}),
        },
        callStack: [algorithm.id.replace('-', '_')],
      })),
    [algorithm.id, dataset, targetValue]
  );

  const steps = engineSteps || localSteps;

  const currentStep = steps[Math.min(stepIndex, steps.length - 1)] || {
    array: dataset,
    comparisons: 0,
    swaps: 0,
    message: '',
    variables: {},
    callStack: [],
    line: null,
    event: 'START',
  };

  // Forward / Reverse playback loop
  useEffect(() => {
    if (!isPlaying) return undefined;
    if (playDirection === 1 && stepIndex >= steps.length - 1) {
      setIsPlaying(false);
      return undefined;
    }
    if (playDirection === -1 && stepIndex <= 0) {
      setIsPlaying(false);
      return undefined;
    }
    const delayMs = Math.max(45, 720 - speed * 65);
    const timer = setTimeout(() => {
      setStepIndex((prev) =>
        Math.max(0, Math.min(steps.length - 1, prev + playDirection))
      );
    }, delayMs);
    return () => clearTimeout(timer);
  }, [isPlaying, playDirection, stepIndex, steps.length, speed]);

  const handleExecuteOnEngine = async (code, ast) => {
    setIsPlaying(false);
    setPlayDirection(1);
    setEngineNotice('Executing on Python AST engine...');
    try {
      const preparedArray =
        algorithm.id === 'binary-search'
          ? [...dataset].sort((a, b) => a - b)
          : dataset;
      const res = await algorithmApi.execute({
        code,
        ast,
        inputs: {
          A: preparedArray,
          arr: preparedArray,
          target: Number(targetValue),
        },
        maxSteps: 600,
      });
      if (res.status === 'completed' && res.events?.length) {
        const mapped = res.events.map((ev) => ({
          array: ev.array?.length ? ev.array : preparedArray,
          comparing: ev.comparing || [],
          swapping: ev.swapping || [],
          sorted:
            ev.event === 'DONE'
              ? (ev.array || preparedArray).map((_, i) => i)
              : [],
          pivot: ev.pivot ?? null,
          found: ev.found ?? null,
          comparisons: ev.comparisons || 0,
          swaps: ev.swaps || 0,
          event: ev.event,
          line: ev.line,
          variables: ev.variables || {},
          callStack: ev.callStack || [],
          message: `[${ev.event}] L${ev.line}: ${ev.message}`,
        }));
        setEngineSteps(mapped);
        setStepIndex(0);
        setEngineNotice(
          `Synced ${mapped.length} deterministic events from Python engine.`
        );
        setIsPlaying(true);
      } else {
        setEngineSteps(null);
        setEngineNotice(res.error?.message || 'Engine returned an error.');
      }
    } catch {
      setEngineSteps(null);
      setEngineNotice('Backend engine offline — synchronized to local trace.');
    }
  };

  const applyNewDataset = (next) => {
    setDataset(next);
    setCustomInput(next.join(', '));
    setEngineSteps(null);
    setStepIndex(0);
    setIsPlaying(false);
    setPlayDirection(1);
    setInputError('');
  };

  const handleSizeChange = (newSize) => {
    setSize(newSize);
    applyNewDataset(generateDataset(newSize, preset));
  };

  const handlePresetChange = (newPreset) => {
    setPreset(newPreset);
    applyNewDataset(generateDataset(size, newPreset));
  };

  const handleRegenerate = () => {
    applyNewDataset(generateDataset(size, preset));
  };

  const handleApplyCustomInput = () => {
    const parsed = parseCustomArray(customInput);
    if (!parsed) {
      setInputError('Please enter at least 2 positive numbers (1–999).');
      return;
    }
    setSize(parsed.length);
    applyNewDataset(parsed);
  };

  const handleTogglePlay = () => {
    if (isPlaying && playDirection === 1) {
      setIsPlaying(false);
      return;
    }
    setPlayDirection(1);
    if (stepIndex >= steps.length - 1) setStepIndex(0);
    setIsPlaying(true);
  };

  const handleToggleReverse = () => {
    if (isPlaying && playDirection === -1) {
      setIsPlaying(false);
      return;
    }
    setPlayDirection(-1);
    if (stepIndex <= 0) return;
    setIsPlaying(true);
  };

  const handleGenerateAI = async () => {
    setIsGeneratingAI(true);
    try {
      const res = await aiApi.generate({
        prompt: promptText || algorithm.defaultPrompt,
        pseudocode: algorithm.pseudocode,
      });
      setAiResult(res);
      if (res.recommendedDataStructure) {
        setDataStructure(res.recommendedDataStructure);
      }
      setEngineNotice(`AI generated & validated ${res.algorithmName} (${res.provider}).`);
    } catch {
      setEngineNotice('AI backend unreachable — showing built-in validated code.');
    } finally {
      setIsGeneratingAI(false);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <DataStructureSelector
        selectedId={dataStructure}
        onSelect={setDataStructure}
      />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <div className="xl:col-span-6">
          <AlgorithmEditorPanel
            algorithm={algorithm}
            onSelectAlgorithm={setAlgorithmId}
            promptText={promptText}
            onPromptChange={setPromptText}
            onExecuteCode={handleExecuteOnEngine}
            activeLine={currentStep.line}
            onApply={() => {
              setEngineSteps(null);
              setStepIndex(0);
              setIsPlaying(false);
              setPlayDirection(1);
            }}
          />
        </div>
        <div className="xl:col-span-6">
          <InputConfigPanel
            size={size}
            onSizeChange={handleSizeChange}
            speed={speed}
            onSpeedChange={setSpeed}
            preset={preset}
            onPresetChange={handlePresetChange}
            customInput={customInput}
            onCustomInputChange={setCustomInput}
            onApplyCustomInput={handleApplyCustomInput}
            onRegenerate={handleRegenerate}
            targetValue={targetValue}
            onTargetChange={setTargetValue}
            isSearchAlgorithm={algorithm.id === 'binary-search'}
            inputError={inputError}
          />
        </div>
      </div>

      <ExecutionControls
        isPlaying={isPlaying}
        playDirection={playDirection}
        onTogglePlay={handleTogglePlay}
        onToggleReverse={handleToggleReverse}
        onStepBack={() => {
          setIsPlaying(false);
          setStepIndex((prev) => Math.max(0, prev - 1));
        }}
        onStepForward={() => {
          setIsPlaying(false);
          setStepIndex((prev) => Math.min(steps.length - 1, prev + 1));
        }}
        onReset={() => {
          setIsPlaying(false);
          setPlayDirection(1);
          setStepIndex(0);
        }}
        stepIndex={stepIndex}
        totalSteps={steps.length}
        onSeek={(idx) => {
          setIsPlaying(false);
          setStepIndex(idx);
        }}
        comparisons={currentStep.comparisons}
        swaps={currentStep.swaps}
        statusMessage={engineNotice || currentStep.message}
      />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <div className="xl:col-span-8">
          <VisualizationCanvas
            algorithm={algorithm}
            dataStructure={dataStructure}
            currentStep={currentStep}
          />
        </div>
        <div className="xl:col-span-4">
          <VariableInspector
            variables={currentStep.variables}
            callStack={currentStep.callStack}
            activeLine={currentStep.line}
          />
        </div>
      </div>

      <ExecutionTimeline
        steps={steps}
        currentIndex={stepIndex}
        onSelectStep={(idx) => {
          setIsPlaying(false);
          setStepIndex(idx);
        }}
      />

      <TestingDebugPanel algorithm={algorithm} />

      <GeneratedCodePanel
        algorithm={algorithm}
        aiResult={aiResult}
        onGenerateAI={handleGenerateAI}
        isGenerating={isGeneratingAI}
      />
    </div>
  );
}
