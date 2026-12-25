const TONES = {
  accent: 'bg-clay-accent/15 text-[#c5beff] border-clay-accent/30',
  cyan: 'bg-clay-cyan/15 text-[#8ce0ff] border-clay-cyan/30',
  emerald: 'bg-clay-emerald/15 text-[#8cf0c8] border-clay-emerald/30',
  amber: 'bg-clay-amber/15 text-[#fde18a] border-clay-amber/30',
  rose: 'bg-clay-rose/15 text-[#fda4b4] border-clay-rose/30',
  neutral: 'bg-clay-surface-elevated/80 text-clay-muted border-clay-border',
};

export function ClayBadge({
  children,
  tone = 'neutral',
  dot = false,
  className = '',
}) {
  const dotColors = {
    accent: 'bg-clay-accent',
    cyan: 'bg-clay-cyan',
    emerald: 'bg-clay-emerald',
    amber: 'bg-clay-amber',
    rose: 'bg-clay-rose',
    neutral: 'bg-clay-muted',
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium backdrop-blur-sm ${
        TONES[tone] || TONES.neutral
      } ${className}`}
    >
      {dot && (
        <span
          className={`h-2 w-2 rounded-full ${dotColors[tone] || dotColors.neutral}`}
        />
      )}
      {children}
    </span>
  );
}
