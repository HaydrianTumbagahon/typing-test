const variants = {
  primary: 'bg-cyan-500 text-slate-950 hover:bg-cyan-400',
  secondary: 'border border-slate-700 bg-slate-900/70 text-slate-100 hover:border-slate-500 hover:bg-slate-800',
}

export function Button({ children, variant = 'primary', className = '', ...props }) {
  return (
    <button
      type="button"
      className={`rounded-full px-5 py-3 text-sm font-medium transition-colors ${variants[variant]} ${className}`.trim()}
      {...props}
    >
      {children}
    </button>
  )
}
