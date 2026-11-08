import CreateSessionForm from "../../features/sessions/CreateSessionForm";

type PopupType = "Create" | "Messages";

type NavigationPopupProps = {
  popup: PopupType;
  onClose: () => void;
};

function NavigationPopup({ popup, onClose }: NavigationPopupProps) {
  if (popup === "Create") {
    return <CreateSessionForm popup={popup} onClose={onClose} />;
  }
  return (
    <div onClick={onClose}>
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="messages-title"
        onClick={(event) => event.stopPropagation()}
      >
        <button type="button" onClick={onClose}>
          Close ✕
        </button>

        <h2 id="messages-title">Messages</h2>

        <p>Your messages will appear here.</p>
      </section>
    </div>
  );
}

export default NavigationPopup;
