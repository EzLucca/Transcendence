type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement>;

function Button({ children, type = "button", ...buttonProps }: ButtonProps) {
  return (
    <button type={type} {...buttonProps}>
      {children}
    </button>
  );
}

export default Button;
