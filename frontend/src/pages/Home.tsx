import { useState } from "react";
import UserForm from "../UserForm";
import UserList from "../UserList";
import { getUsers } from "../api/Users";
import type { User } from "../User";

function Home() {
  const [users, setUsers] = useState<User[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const fetchUsers = async () => {
    try {
      setError("");

      setLoading(true);
      const data = await getUsers();

      setUsers(data);
    } catch (e) {
      console.error(e);
      setError(String(e));
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="main-content">
      <section id="home-section" className="page-section">
        <h1>Register User</h1>
        <UserForm onUserCreated={fetchUsers} />
        {loading && <p>loading users...</p>}
        {error && <p className="error-message">{error}</p>}
        <UserList users={users} />
      </section>

      <section id="discover-section" className="page-section">
        <h2>Discover</h2>
        <p>Discover users and explore what's new.</p>
      </section>
    </main>
  );
}

export default Home;
