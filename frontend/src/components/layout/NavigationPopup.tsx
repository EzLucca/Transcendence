import CreateSessionForm from "../../features/sessions/CreateSessionForm";
import Popup from "../ui/Popup";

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
    <Popup title="Messages" onClose={onClose}>
      <p>Your messages will appear here.</p>
    </Popup>
  );
}

export default NavigationPopup;
