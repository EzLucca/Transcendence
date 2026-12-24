import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import Button from "../ui/Button";
import NavigationPopup from "./NavigationPopup";
import menuIcon from "../../assets/icons/menuIcon.svg";
import closeIcon from "../../assets/icons/closeIcon.svg";
import { useAuth } from "../../features/users/AuthProvider";

type Tab = "Home" | "Discover" | "Create" | "Messages" | "Profile" | "Login" | "Chat";

function NavigationBar() {
  const [popup, setPopup] = useState<"Create" | "Messages" | "Login" | null>(null);
  const [open, setOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState("");

  const { user, loading, logout } = useAuth();
  const needsOnboarding = user !== null && !user.onboarding_completed;

  const navigate = useNavigate();
  const location = useLocation();

  let activeTab: Tab = "Home";
  if (location.pathname === "/profile") activeTab = "Profile";
  if (location.pathname === "/chat") activeTab = "Chat";
  if (location.hash === "#discover") activeTab = "Discover";
  if (popup) activeTab = popup;

  const handleTabClick = (tab: Tab) => {
    if (tab === "Home") {
      setPopup(null);

      // Change the browser URL to /
      navigate("/");
      window.scrollTo(0, 0);
      return;
    }

    if (tab === "Discover") {
      setPopup(null);

      navigate("/#discover");
      document.getElementById("discover")?.scrollIntoView();
      return;
    }

    if (tab === "Create" || tab === "Messages" || tab === "Login") {
      setPopup(tab);
      return;
    }

		if (tab === "Chat") {
			setPopup(null);
			navigate("/chat")
			return
		}

    setPopup(null);
    navigate("/profile");
  };

  const handleLogout = async () => {
    if (loading || loggingOut) return;

    setLoggingOut(true);
    setLogoutError("");

    try {
      await logout();
      setPopup(null);
      setOpen(false);
      navigate("/");
    } catch (error) {
      setLogoutError(error instanceof Error ? error.message : "Failed to log out");
    } finally {
      setLoggingOut(false);
    }
  };

  const tabs = ["Home", "Discover", "Create", "Messages", "Profile", "Chat"] as const;

  return (
    <>
      {popup && !needsOnboarding && (
        <NavigationPopup popup={popup} onClose={() => setPopup(null)} />
      )}

      <nav
        aria-label="Main navigation"
        className="sticky top-0 z-50 border-b border-border bg-content-bg px-4 py-3 lg:px-10"
      >
        {!needsOnboarding && (
          <Button
            className="md:hidden border-0!"
            onClick={() => setOpen(!open)}
            aria-label={open ? "Close navigation" : "Open navigation"}
            aria-expanded={open}
          >
            <img className="size-6" src={open ? closeIcon : menuIcon} alt="" aria-hidden="true" />
          </Button>
        )}

        <div
          className={`
          ${needsOnboarding || open ? "flex" : "hidden"}
          mt-3 flex-col gap-2
          md:mt-0 md:flex md:flex-row md:justify-center
        `}
        >
          {/* During onboarding, keep Log out available and hide the app tabs. */}
          {needsOnboarding ? (
            <p className="label-text self-center">Complete your profile</p>
          ) : (
            tabs.map((tab) => (
              <Button
                key={tab}
                className={`w-full border-transparent md:w-auto ${activeTab === tab ? "underline decoration-highlight decoration-4 underline-offset-8" : ""}`}
                onClick={() => handleTabClick(tab)}
                aria-current={
                  activeTab === tab && tab !== "Create" && tab !== "Messages" ? "page" : undefined
                }
                aria-label={tab}
              >
                {tab}
              </Button>
            ))
          )}
          {user ? (
            <Button
              className="w-full md:w-auto"
              onClick={handleLogout}
              disabled={loading || loggingOut}
            >
              {loggingOut ? "Logging out..." : "Log out"}
            </Button>
          ) : (
            <Button
              className={`w-full md:w-auto ${activeTab === "Login" ? "bg-highlight" : ""}`}
              onClick={() => handleTabClick("Login")}
              disabled={loading}
            >
              {loading ? "Checking login..." : "Log in"}
            </Button>
          )}
          {logoutError && (
            <p className="text-error" role="alert">
              {logoutError}
            </p>
          )}
        </div>
      </nav>
    </>
  );
}
export default NavigationBar;
