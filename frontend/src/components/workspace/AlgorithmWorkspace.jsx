import { useEffect, useMemo, useState } from 'react';
import { ALGORITHMS } from '../../data/sampleData';
import {
  generateAlgorithmSteps,
  generateDataset,
  parseCustomArray,
} from '../../utils/algorithmEngine';
import { AlgorithmEditorPanel } from './AlgorithmEditorPanel';
import { DataStructureSelector } from './DataStructureSelector';
import { ExecutionControls } from './ExecutionControls';
import { GeneratedCodePanel } from './GeneratedCodePanel';
import { InputConfigPanel } from './InputConfigPanel';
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

  // Sync when a new project or algorithm shortcut is opened from dashboard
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
    }
  }, [initialProject]);

  useEffect(() => {
    setPromptText(algorithm.defaultPrompt);
    setStepIndex(0);
    setIsPlaying(false);
  }, [algorithm]);

  const steps = useMemo(
    () =>
      generateAlgorithmSteps(
        algorithm.id,
        dataset,
        algorithm.id === 'binary-search' ? Number(targetValue) : null
      ),
    [algorithm.id, dataset, targetValue]
  );

  const currentStep = steps[Math.min(stepIndex, steps.length - 1)] || {
    array: dataset,
    comparisons: 0,
    swaps: 0,
    message: '',
  };

  // Playback loop
  useEffect(() => {
    if (!isPlaying) return undefined;
    if (stepIndex >= steps.length - 1) {
      setIsPlaying(false);
      return undefined;
    }
    const delayMs = Math.max(45, 720 - speed * 65);
    const timer = setTimeout(() => {
      setStepIndex((prev) => Math.min(prev + 1, steps.length - 1));
    }, delayMs);
    return () => clearTimeout(timer);
  }, [isPlaying, stepIndex, steps.length, speed]);

  const applyNewDataset = (next) => {
    setDataset(next);
    setCustomInput(next.join(', '));
    setStepIndex(0);
    setIsPlaying(false);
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
    if (stepIndex >= steps.length - 1) {
      setStepIndex(0);
      setIsPlaying(true);
    } else {
      setIsPlaying((prev) => !prev);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Data Structure Selection Panel */}
      <DataStructureSelector
        selectedId={dataStructure}
        onSelect={setDataStructure}
      />

      {/* Editor + Input Config Split */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <div className="xl:col-span-6">
          <AlgorithmEditorPanel
            algorithm={algorithm}
            onSelectAlgorithm={setAlgorithmId}
            promptText={promptText}
            onPromptChange={setPromptText}
            onApply={() => {
              setStepIndex(0);
              setIsPlaying(false);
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

      {/* Execution Controls */}
      <ExecutionControls
        isPlaying={isPlaying}
        onTogglePlay={handleTogglePlay}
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
        statusMessage={currentStep.message}
      />

      {/* Visualization Workspace + Generated Code Panel */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <div className="xl:col-span-7">
          <VisualizationCanvas
            algorithm={algorithm}
            dataStructure={dataStructure}
            currentStep={currentStep}
          />
        </div>
        <div className="xl:col-span-5">
          <GeneratedCodePanel algorithm={algorithm} />
        </div>
      </div>
    </div>
  );
}
