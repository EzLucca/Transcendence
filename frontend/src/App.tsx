import { BrowserRouter, Route, Routes } from "react-router-dom";
import Home from "./pages/Home";
import Profile from "./pages/Profile";
import NavigationBar from "./components/layout/NavigationBar";

function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen bg-page-bg text-main-text font-body text-body">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/profile" element={<Profile />} />
        </Routes>

        <NavigationBar />
      </div>
    </BrowserRouter>
  );
}

export default App;
