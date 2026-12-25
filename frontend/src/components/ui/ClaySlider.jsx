export function ClaySlider({
  label,
  value,
  min = 0,
  max = 100,
  step = 1,
  suffix = '',
  onChange,
  id,
}) {
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between text-xs">
        <label
          htmlFor={id}
          className="font-medium uppercase tracking-wider text-clay-subtle"
        >
          {label}
        </label>
        <span className="font-mono font-semibold text-clay-cyan">
          {value}
          {suffix}
        </span>
      </div>
      <div className="clay-inset flex items-center px-3 py-2 rounded-full">
        <input
          id={id}
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-clay-surface-elevated accent-[#7c6cf8]"
        />
      </div>
    </div>
  );
}
