import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Button from "../ui/Button";
import NavigationPopup from "./NavigationPopup";
import menuIcon from "../../assets/icons/menuIcon.svg";
import closeIcon from "../../assets/icons/closeIcon.svg";

type Tab = "Home" | "Discover" | "Create" | "Messages" | "Profile" | "Login";

function NavigationBar() {
  const [activeTab, setActiveTab] = useState<Tab>("Home");
  const [popup, setPopup] = useState<"Create" | "Messages" | "Login" | null>(null);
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

    if (tab === "Create" || tab === "Messages" || tab === "Login") {
      setActiveTab(tab);
      setPopup(tab);
      return;
    }

    setPopup(null);
    setActiveTab("Profile");
    navigate("/profile");
  };

  const tabs = ["Home", "Discover", "Create", "Messages", "Profile", "Login"] as const;

  return (
    <>
      {popup && <NavigationPopup popup={popup} onClose={() => setPopup(null)} />}

      <nav
        aria-label="Main navigation"
        className="sticky top-0 z-50 border-b border-border bg-content-bg px-4 py-3 lg:px-10"
      >
        <Button
          className="md:hidden border-0!"
          onClick={() => setOpen(!open)}
          aria-label={open ? "Close navigation" : "Open navigation"}
          aria-expanded={open}
        >
          <img className="size-6" src={open ? closeIcon : menuIcon} alt="" aria-hidden="true" />
        </Button>

        <div
          className={`
          ${open ? "flex" : "hidden"}
          mt-3 flex-col gap-2
          md:mt-0 md:flex md:flex-row md:justify-center
        `}
        >
          {tabs.map((tab) => (
            <Button
              key={tab}
              className={`w-full border-transparent md:w-auto ${activeTab === tab ? "underline decoration-highlight decoration-4 underline-offset-8" : ""}`}
              onClick={() => handleTabClick(tab)}
              aria-current={
                activeTab === tab && tab !== "Create" && tab !== "Messages" && tab !== "Login"
                  ? "page"
                  : undefined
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
