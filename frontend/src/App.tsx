import { BrowserRouter, Route, Routes } from "react-router-dom";
import Home from "./pages/Home";
import Profile from "./pages/Profile";
import Onboarding from "./pages/Onboarding";
import NavigationBar from "./components/layout/NavigationBar";
import Footer from "./components/layout/Footer";
import OnboardingGuard from "./features/onboarding/OnboardingGuard";
import Chat from "@/features/messages/Chat";

function App() {
  return (
    <BrowserRouter>
      <OnboardingGuard>
        <div className="body-text flex flex-col min-h-screen bg-page-bg">
          <NavigationBar />

          <main className="flex-1">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/profile" element={<Profile />} />
              <Route path="/onboarding" element={<Onboarding />} />
              <Route path="/chat" element={<Chat />} />
            </Routes>
          </main>
          <Footer />
        </div>
      </OnboardingGuard>
    </BrowserRouter>
  );
}

export default App;
