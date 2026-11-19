import CreateSessionForm from "../../features/sessions/CreateSessionForm";
import Popup from "../ui/Popup";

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
    return (
      <Popup title="Log in" onClose={onClose}>
        <p>Login form goes here.</p>
      </Popup>
    );
  }

  return (
    <Popup title="Messages" onClose={onClose}>
      <p>Your messages will appear here.</p>
    </Popup>
  );
}

export default NavigationPopup;
