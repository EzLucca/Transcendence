import CreateSessionForm from "../../features/sessions/CreateSessionForm";
import AuthPopup from "../../features/users/AuthPopup";

type PopupType = "Create" | "Login";

type NavigationPopupProps = {
  popup: PopupType;
  onClose: () => void;
};

function NavigationPopup({ popup, onClose }: NavigationPopupProps) {
  if (popup === "Create") {
    return <CreateSessionForm popup={popup} onClose={onClose} />;
  }

  return <AuthPopup onClose={onClose} />;
}

export default NavigationPopup;
