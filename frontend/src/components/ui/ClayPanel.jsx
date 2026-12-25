export function ClayPanel({ children, className = '', ...props }) {
  return (
    <div className={`clay-inset ${className}`} {...props}>
      {children}
    </div>
  );
}
