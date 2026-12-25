import { motion } from 'framer-motion';

const VARIANTS = {
  accent: 'clay-button-accent',
  ghost: 'clay-button-ghost',
  subtle:
    'bg-clay-surface/70 border border-clay-border text-clay-muted hover:text-clay-text hover:border-clay-border-strong',
};

const SIZES = {
  sm: 'px-3.5 py-2 text-xs rounded-clay-sm gap-1.5',
  md: 'px-5 py-2.5 text-sm rounded-clay-sm gap-2',
  lg: 'px-6 py-3 text-base rounded-clay-md gap-2.5',
};

export function ClayButton({
  children,
  variant = 'accent',
  size = 'md',
  className = '',
  disabled = false,
  type = 'button',
  ...props
}) {
  return (
    <motion.button
      type={type}
      disabled={disabled}
      whileHover={disabled ? undefined : { y: -1.5, scale: 1.015 }}
      whileTap={disabled ? undefined : { y: 1, scale: 0.97 }}
      transition={{ type: 'spring', stiffness: 420, damping: 26 }}
      className={`inline-flex items-center justify-center font-semibold tracking-tight transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-clay-accent/70 disabled:opacity-50 disabled:cursor-not-allowed ${
        VARIANTS[variant] || VARIANTS.accent
      } ${SIZES[size] || SIZES.md} ${className}`}
      {...props}
    >
      {children}
    </motion.button>
  );
}
