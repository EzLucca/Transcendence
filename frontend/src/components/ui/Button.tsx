type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement>;

function Button({ children, className = "", type = "button", ...buttonProps }: ButtonProps) {
  return (
    <button
      type={type}
      className={`
        min-h-11 border-2 border-main-text bg-content-bg px-4 py-2
        font-mono text-button font-bold uppercase
        hover:bg-highlight
        focus-visible:outline-3 focus-visible:outline-focus focus-visible:outline-offset-3
        ${className}
      `}
      {...buttonProps}
    >
      {children}
    </button>
  );
}

export default Button;
