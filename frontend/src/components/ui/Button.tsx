type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement>;

function Button({ children, className = "", type = "button", ...buttonProps }: ButtonProps) {
  return (
    <button
      type={type}
      className={`
        button-text focus-ring min-h-11 rounded-box bg-content-bg px-4 py-2
        hover:bg-highlight disabled:cursor-not-allowed disabled:opacity-50
        ${className}
      `}
      {...buttonProps}
    >
      {children}
    </button>
  );
}

export default Button;
