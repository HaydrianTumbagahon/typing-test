const variants = {
  primary: 'button-primary',
  secondary: 'button-secondary',
}

export function Button({ children, variant = 'primary', className = '', ...props }) {
  return (
    <button
      type="button"
      className={`simple-button ${variants[variant]} ${className}`.trim()}
      {...props}
    >
      {children}
    </button>
  )
}
