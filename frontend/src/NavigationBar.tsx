import { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import "./App.css";

type Tab = "Home" | "Discover" | "Create" | "Messages" | "Profile";

function NavigationBar (){

  const [activeTab, setActiveTab] = useState<Tab>("Home");
  const [popup, setPopup] = useState<"Create" | "Messages" | null>(null);

  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (location.pathname === "/profile") {
      setActiveTab("Profile");
    }
  }, [location.pathname]);

  const handleTabClick = (tab: Tab) => {
    if (tab === "Home" || tab === "Discover") {
      setPopup(null);
      setActiveTab(tab);

      document.getElementById(
        tab === "Home" ? "home-section" : "discover-section"
      )?.scrollIntoView({ behavior: "smooth", block: "start" });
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

    return (
        <>
      {popup && (
        <div
          className="popup-backdrop"
          onClick={() => setPopup(null)}
        >
          <section
            className="popup-panel"
            role="dialog"
            aria-modal="true"
            aria-labelledby="popup-title"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              className="popup-close"
              onClick={() => setPopup(null)}
              aria-label="Close popup"
            >
              ×
            </button>

            <h2 id="popup-title">
              {popup === "Create" ? "Create something new" : "Messages"}
            </h2>

            {popup === "Create" ? (
              <div>
                <p>Start creating something new.</p>
                {/* Add your create form or component here */}
              </div>
            ) : (
              <div>
                <p>Your messages will appear here.</p>
                {/* Add your messaging component here */}
              </div>
            )}
          </section>
        </div>
      )}

      <nav className="top-nav" aria-label="Main navigation">
        {([
          { tab: "Home", icon: "⌂" },
          { tab: "Discover", icon: "⌕" },
          { tab: "Create", icon: "+" },
          { tab: "Messages", icon: "✉" },
          { tab: "Profile", icon: "♙" },
        ] as const).map(({ tab, icon }) => (
          <button
            key={tab}
            type="button"
            className={`nav-tab ${
              activeTab === tab ? "active" : ""
            } ${tab === "Create" ? "create-tab" : ""}`}
            onClick={() => handleTabClick(tab)}
            aria-current={
              activeTab === tab && tab !== "Create" && tab !== "Messages"
                ? "page"
                : undefined
            }
            aria-label={tab}
          >
            <span className="nav-icon" aria-hidden="true">
              {icon}
            </span>
            <span className="nav-label">
              {tab === "Create" ? "Create" : tab}
            </span>
          </button>
        ))}
      </nav>
      </>
    );
}
export default NavigationBar;
