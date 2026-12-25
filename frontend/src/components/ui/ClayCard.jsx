import { motion } from 'framer-motion';

export function ClayCard({
  children,
  className = '',
  elevated = false,
  interactive = false,
  ...props
}) {
  const baseClass = elevated ? 'clay-surface' : 'clay-surface-sm';

  if (interactive) {
    return (
      <motion.div
        whileHover={{ y: -3, scale: 1.008 }}
        whileTap={{ y: 1, scale: 0.992 }}
        transition={{ type: 'spring', stiffness: 360, damping: 24 }}
        className={`${baseClass} ${className}`}
        {...props}
      >
        {children}
      </motion.div>
    );
  }

  return (
    <div className={`${baseClass} ${className}`} {...props}>
      {children}
    </div>
  );
}
