type TextButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement>;

function TextButton({
  children,
  className = "",
  type = "button",
  ...buttonProps
}: TextButtonProps) {
  return (
    <button
      type={type}
      className={`
        focus-ring button-text underline underline-offset-4 hover:bg-highlight
        ${className}
      `}
      {...buttonProps}
    >
      {children}
    </button>
  );
}

export default TextButton;
