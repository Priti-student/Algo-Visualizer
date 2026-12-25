import { Shuffle, SlidersHorizontal } from 'lucide-react';
import { ClayButton, ClayCard, ClayInput, ClaySlider } from '../ui';

const PRESETS = [
  { id: 'random', label: 'Random' },
  { id: 'nearly-sorted', label: 'Nearly Sorted' },
  { id: 'reversed', label: 'Reversed' },
  { id: 'sorted', label: 'Sorted' },
];

export function InputConfigPanel({
  size,
  onSizeChange,
  speed,
  onSpeedChange,
  preset,
  onPresetChange,
  customInput,
  onCustomInputChange,
  onApplyCustomInput,
  onRegenerate,
  targetValue,
  onTargetChange,
  isSearchAlgorithm,
  inputError,
}) {
  return (
    <ClayCard elevated className="flex h-full flex-col gap-4 p-5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="h-4 w-4 text-clay-cyan" />
          <h3 className="text-sm font-bold text-clay-text">
            Input Configuration
          </h3>
        </div>
        <ClayButton variant="ghost" size="sm" onClick={onRegenerate}>
          <Shuffle className="h-3.5 w-3.5" />
          Shuffle
        </ClayButton>
      </div>

      {/* Distribution Presets */}
      <div className="flex flex-col gap-1.5">
        <span className="text-[11px] font-medium uppercase tracking-wider text-clay-subtle">
          Distribution Preset
        </span>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {PRESETS.map((p) => {
            const active = preset === p.id;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => onPresetChange(p.id)}
                className={`rounded-clay-sm px-2.5 py-2 text-[11px] font-semibold border transition-all ${
                  active
                    ? 'clay-button-accent border-white/20'
                    : 'bg-clay-inset border-white/5 text-clay-muted hover:text-clay-text'
                }`}
              >
                {p.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <ClaySlider
          id="dataset-size"
          label="Array Size"
          value={size}
          min={5}
          max={28}
          onChange={onSizeChange}
          suffix=" items"
        />
        <ClaySlider
          id="anim-speed"
          label="Playback Speed"
          value={speed}
          min={1}
          max={10}
          onChange={onSpeedChange}
          suffix="x"
        />
      </div>

      <div className="flex flex-col gap-2 sm:flex-row sm:items-end">
        <div className="flex-1">
          <ClayInput
            id="custom-array"
            label="Custom Dataset (comma-separated)"
            value={customInput}
            onChange={(e) => onCustomInputChange(e.target.value)}
            placeholder="e.g. 42, 18, 67, 29, 84"
          />
        </div>
        <ClayButton
          variant="ghost"
          size="md"
          onClick={onApplyCustomInput}
          className="shrink-0"
        >
          Apply
        </ClayButton>
      </div>

      {isSearchAlgorithm && (
        <ClayInput
          id="search-target"
          label="Search Target Value"
          type="number"
          value={targetValue}
          onChange={(e) => onTargetChange(e.target.value)}
          placeholder="Enter target number"
        />
      )}

      {inputError && (
        <p className="text-xs text-clay-rose">{inputError}</p>
      )}
    </ClayCard>
  );
}
