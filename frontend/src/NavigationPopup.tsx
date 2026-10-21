import CreateFormSession from "./CreateFormSession.tsx";
import MessageFormSession from "./MessageFormSession.tsx";

type PopupType = "Create" | "Messages";

type NavigationPopupProps = {
  popup: PopupType;
  onClose: () => void;
};

function NavigationPopup({ popup, onClose }: NavigationPopupProps) {
  if (popup === "Create") {
    return <CreateFormSession popup={popup} onClose={onClose} />;
  }
  return (
    <div
      className="fixed inset-0 z-[10000] flex items-center justify-center bg-black/50 p-4"
      onClick={onClose}
    >
      <MessageFormSession popup={popup} onClose={onClose} />
    </div>
  );
}

export default NavigationPopup;
