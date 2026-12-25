export function ClayInput({ label, className = '', id, ...props }) {
  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label
          htmlFor={id}
          className="text-xs font-medium uppercase tracking-wider text-clay-subtle"
        >
          {label}
        </label>
      )}
      <input
        id={id}
        className={`clay-inset w-full px-4 py-2.5 text-sm text-clay-text placeholder:text-clay-subtle focus:outline-none focus:ring-2 focus:ring-clay-accent/50 transition-shadow ${className}`}
        {...props}
      />
    </div>
  );
}
