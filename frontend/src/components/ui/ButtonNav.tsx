import "../../App.css";

type CSSVars = React.CSSProperties & {
  [key: `--${string}`]: string | number | undefined;
};

type ButtonNavProps = {
  children: React.ReactNode;
  onClick?: () => void;
  color?: string;
  rotation?: string;
  textColor?: string;
  type?: "button" | "submit" | "reset";
};

function ButtonNav({
  children,
  onClick,
  color = "#FFFFFF",
  rotation = "rotate-0",
  textColor = "#000",
  type = "button"
}: ButtonNavProps) {
  const defaultTextColor =
    color.toLowerCase() === "black" || color.toLowerCase() === "#000000" ? "white" : textColor;

  return (
    <button
      type={type}
      onClick={onClick}
      style={
        {
          backgroundColor: color,
          "--button-text-color": defaultTextColor
        } as CSSVars
      }
      className={`
            flex self-start shrink-0
            items-center justify-center gap-2
            w-auto min-w-[100px] min-h-11
            px-4 py-2.5
            border-2 border-black rounded-none
            font-mono font-bold
            text-[13px] uppercase
            ${rotation}
            text-[color:var(--button-text-color)]
            hover:text-black
            hover:rotate-0
            hover:-translate-x-0.5
            hover:-translate-y-[3px]
            hover:shadow-[5px_5px_0_#0A0A0A]
            hover:scale-105
            active:translate-x-0.5
            active:translate-y-0.5
            active:scale-[0.97]
            leading-[1.1] whitespace-nowrap
            cursor-pointer hover:!bg-yellow-300
            transition-all duration-300 
           `}
    >
      {children}
    </button>
  );
}

export default ButtonNav;
