import type { ReactNode } from "react";
import Button from "./Button";

type PopupProps = {
  title: string;
  onClose: () => void;
  children: ReactNode;
};

function Popup({ title, onClose, children }: PopupProps) {
  return (
    <div className="fixed inset-0 z-60 overflow-y-auto bg-main-text/50 p-4" onClick={onClose}>
      <section
        className="mx-auto w-full max-w-2xl  border-2 border-main-text bg-content-bg p-6"
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onClick={(event) => event.stopPropagation()}
      >
        <div className="mb-6 flex items-start justify-between gap-4">
          <h2 className="popup-title">{title}</h2>
          <Button onClick={onClose}>Close ✕</Button>
        </div>

        {children}
      </section>
    </div>
  );
}

export default Popup;
