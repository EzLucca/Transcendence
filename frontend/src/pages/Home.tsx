import { useAuth } from "../features/users/AuthContext";

function Home() {
  const { user, loading, error } = useAuth();

  return (
    <main className="page-layout">
      <section id="home" className="space-y-4">
        <h1 className="page-title">Home</h1>
        {/* Temporary display for checking login and page refresh behavior. */}
        <p role="status">
          {loading
            ? "Checking login..."
            : error
              ? error
              : user
                ? `Logged in as ${user.username} (${user.email})`
                : "Not logged in"}
        </p>
      </section>

      <section id="discover" className="mt-15 space-y-2">
        <h2 className="section-title">Discover</h2>
        <p className="intro-text">Discover users and explore what's new.</p>
      </section>
    </main>
  );
}

export default Home;
