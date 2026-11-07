import { useState } from "react";
import UserForm from "../features/users/UserForm";
import UserList from "../features/users/UserList";
import { getUsers } from "../features/users/users.api";
import type { User } from "../features/users/user.types";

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
      <section id="home" className="page-section">
        <h1>Register User</h1>
        <UserForm onUserCreated={fetchUsers} />
        {loading && <p>loading users...</p>}
        {error && <p className="error-message">{error}</p>}
        <UserList users={users} />
      </section>

      <section id="discover" className="page-section">
        <h2>Discover</h2>
        <p>Discover users and explore what's new.</p>
      </section>
    </main>
  );
}

export default Home;
