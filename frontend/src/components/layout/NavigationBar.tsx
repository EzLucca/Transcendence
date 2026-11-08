import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Button from "../ui/Button";
import NavigationPopup from "./NavigationPopup";

type Tab = "Home" | "Discover" | "Create" | "Messages" | "Profile";

function NavigationBar() {
  const [activeTab, setActiveTab] = useState<Tab>("Home");
  const [popup, setPopup] = useState<"Create" | "Messages" | null>(null);
  const [open, setOpen] = useState(false);

  const navigate = useNavigate();

  const handleTabClick = (tab: Tab) => {
    if (tab === "Home") {
      setPopup(null);
      setActiveTab(tab);

      // Change the browser URL to /
      navigate("/");
      window.scrollTo(0, 0);
      return;
    }

    if (tab === "Discover") {
      setPopup(null);
      setActiveTab(tab);

      navigate("/#discover");
      document.getElementById("discover")?.scrollIntoView();
      return;
    }

    if (tab === "Create" || tab === "Messages") {
      setActiveTab(tab);
      setPopup(tab);
      return;
    }

    setPopup(null);
    setActiveTab("Profile");
    navigate("/profile");
  };

  const tabs = ["Home", "Discover", "Create", "Messages", "Profile"] as const;

  return (
    <>
      {popup && <NavigationPopup popup={popup} onClose={() => setPopup(null)} />}
      <nav aria-label="Main navigation">
        {/* Hamburger button: mobile only */}
        <button
          type="button"
          onClick={() => setOpen(!open)}
          aria-label={open ? "Close navigation" : "Open navigation"}
          aria-expanded={open}
        >
          Menu
        </button>

        {/* Navigation items */}
        <div>
          {tabs.map((tab) => (
            <Button
              key={tab}
              onClick={() => {
                handleTabClick(tab);
              }}
              aria-current={
                activeTab === tab && tab !== "Create" && tab !== "Messages" ? "page" : undefined
              }
              aria-label={tab}
            >
              {tab}
            </Button>
          ))}
        </div>
      </nav>
    </>
  );
}
export default NavigationBar;
