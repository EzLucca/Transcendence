import SessionList from "../features/sessions/SessionList";

function Home() {
  return (
    <main className="page-layout">
      <section id="home" className="space-y-4">
        <h1 className="page-title">Home</h1>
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
