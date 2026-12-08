import { useState } from "react";
import Button from "../../components/ui/Button";
import Popup from "../../components/ui/Popup";
import LoginForm from "./LoginForm";
import CreateUserForm from "./CreateUserForm";

type AuthPopupProps = {
  onClose: () => void;
};

function AuthPopup({ onClose }: AuthPopupProps) {
  const [view, setView] = useState<"login" | "signup">("login");

  return (
    <Popup title={view === "login" ? "Log in" : "Sign up"} onClose={onClose}>
      <div className="mb-6 grid grid-cols-2">
        <Button
          className={view === "login" ? "bg-highlight" : ""}
          onClick={() => setView("login")}
          aria-pressed={view === "login"}
        >
          Log in
        </Button>

        <Button
          className={view === "signup" ? "bg-highlight" : ""}
          onClick={() => setView("signup")}
          aria-pressed={view === "signup"}
        >
          Sign up
        </Button>
      </div>
      {view === "login" ? (
        <LoginForm onSuccess={onClose} />
      ) : (
        <CreateUserForm onSuccess={onClose} />
      )}
    </Popup>
  );
}

export default AuthPopup;
