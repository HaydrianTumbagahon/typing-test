const variants = {
  primary: 'bg-blue-600 text-white hover:bg-blue-500',
  secondary: 'border border-slate-700 bg-slate-900/70 text-slate-100 hover:border-slate-500 hover:bg-slate-800',
}

export function Button({ children, variant = 'primary', className = '', ...props }) {
  return (
    <button
      type="button"
      className={`pushable ${className}`.trim()}
      {...props}
    >
      <span className="shadow" />
      <span className="edge" />
      <span className={`front ${variants[variant]}`}>{children}</span>
    </button>
  )
}
