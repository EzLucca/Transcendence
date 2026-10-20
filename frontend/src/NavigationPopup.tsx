<<<<<<< HEAD
import CreateFormSession from "./CreateFormSession.tsx";
import MessageFormSession from "./MessageFormSession.tsx";
=======
import CreateForm from "./CreateForm.tsx";
>>>>>>> b551583 (Redesign the navbar and the create session form)

type PopupType = "Create" | "Messages";

type NavigationPopupProps = {
  popup: PopupType;
  onClose: () => void;
};

function NavigationPopup({ popup, onClose }: NavigationPopupProps) {
  if (popup === "Create") {
<<<<<<< HEAD
    return <CreateFormSession popup={popup} onClose={onClose} />;
=======
    return <CreateForm popup={popup} onClose={onClose} />;
>>>>>>> b551583 (Redesign the navbar and the create session form)
  }
  return (
    <div
      className="fixed inset-0 z-[10000] flex items-center justify-center bg-black/50 p-4"
      onClick={onClose}
    >
<<<<<<< HEAD
      <MessageFormSession popup={popup} onClose={onClose} />
=======
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="messages-title"
        className="relative w-full max-w-[400px] border-2 border-black bg-white p-6 shadow-[7px_7px_0_#0A0A0A]"
        onClick={(event) => event.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute right-3 top-3 border-2 border-black px-3 py-2 font-mono text-xs font-bold hover:bg-yellow-300"
        >
          Close ✕
        </button>

        <h2 id="messages-title" className="mb-4 pr-20 font-mono text-xl font-bold uppercase">
          Messages
        </h2>

        <p className="font-mono text-sm">Your messages will appear here.</p>
      </section>
>>>>>>> b551583 (Redesign the navbar and the create session form)
    </div>
  );
}

export default NavigationPopup;
