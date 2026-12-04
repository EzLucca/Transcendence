import SessionList from "../features/sessions/SessionList";
import { useAuth } from "../features/users/AuthProvider";

function Home() {
  const { user, loading, error } = useAuth();

  let status = "Not logged in";

  if (loading) {
    status = "Checking login...";
  } else if (error) {
    status = error;
  } else if (user) {
    status = `Logged in as ${user.username} (${user.email})`;
  }

  return (
    <main className="page-layout">
      <section id="home" className="space-y-4">
        <h1 className="page-title">Home</h1>
        {/* Temporary display for checking login and page refresh behavior. */}
        <p role="status">{status}</p>
      </section>

      <section id="discover" className="mt-15 space-y-4">
        <h2 className="section-title">Discover</h2>
        <p className="intro-text">Discover users and explore what's new.</p>
        <SessionList />
      </section>
    </main>
  );
}

export default Home;
