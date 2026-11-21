import CreateSessionForm from "../../features/sessions/CreateSessionForm";
import Popup from "../ui/Popup";
import AuthPopup from "../../features/users/AuthPopup";

type PopupType = "Create" | "Messages" | "Login";

type NavigationPopupProps = {
  popup: PopupType;
  onClose: () => void;
};

function NavigationPopup({ popup, onClose }: NavigationPopupProps) {
  if (popup === "Create") {
    return <CreateSessionForm popup={popup} onClose={onClose} />;
  }

  if (popup === "Login") {
    return <AuthPopup onClose={onClose} />;
  }

  return (
    <Popup title="Messages" onClose={onClose}>
      <p>Your messages will appear here.</p>
    </Popup>
  );
}

export default NavigationPopup;
