import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "../../App.css";
import ButtonNav from "../ui/ButtonNav";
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
  const tabColor = {
    Home: "#FFD400",
    Discover: "#FFFFFF",
    Create: "#C9503A",
    Messages: "#1A1A1A",
    Profile: "#EFEFEA"
  };
  const tabRotations = {
    Home: "-rotate-2",
    Discover: "rotate-2",
    Create: "-rotate-3",
    Messages: "rotate-1",
    Profile: "rotate-3"
  };
  const tabTextColors = {
    Home: "#000",
    Discover: "#000",
    Create: "#FFF",
    Messages: "#FFF",
    Profile: "#000"
  } as const;

  return (
    <>
      {popup && <NavigationPopup popup={popup} onClose={() => setPopup(null)} />}
      <nav
        aria-label="Main navigation"
        className="
        fixed inset-x-0 top-0 z-[9999]
        flex flex-col items-start
        w-full min-w-0 gap-2
        bg-white px-2 py-3 sm:px-4
        sm:flex-row sm:items-center sm:justify-center
        "
      >
        {/* Hamburger button: mobile only */}
        <button
          type="button"
          className="self-start p-2 text-xl cursor-pointer sm:hidden"
          onClick={() => setOpen(!open)}
          aria-label={open ? "Close navigation" : "Open navigation"}
          aria-expanded={open}
        >
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-6 w-6"
            aria-hidden="true"
          >
            <line x1="4" y1="6" x2="20" y2="6" />
            <line x1="4" y1="12" x2="20" y2="12" />
            <line x1="4" y1="18" x2="20" y2="18" />
          </svg>
        </button>

        {/* Navigation items */}
        <div
          className={`
            ${open ? "flex" : "hidden"}
            w-full flex-col items-start gap-2
            sm:flex sm:w-auto sm:flex-row sm:items-center sm:justify-center
            `}
        >
          {tabs.map((tab) => (
            <ButtonNav
              key={tab}
              onClick={() => {
                handleTabClick(tab);
              }}
              color={tabColor[tab]}
              rotation={tabRotations[tab]}
              textColor={tabTextColors[tab]}
              aria-current={
                activeTab === tab && tab !== "Create" && tab !== "Messages" ? "page" : undefined
              }
              aria-label={tab}
            >
              {tab}
            </ButtonNav>
          ))}
        </div>
      </nav>
    </>
  );
}
export default NavigationBar;
