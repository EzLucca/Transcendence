import { useState } from "react";
import CreateUserForm from "../features/users/CreateUserForm";
import UserList from "../features/users/UserList";
import { getUsers } from "../features/users/usersApi";
import type { User } from "../features/users/userTypes";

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
    <main>
      <section id="home">
        <h1>Register User</h1>
        <CreateUserForm onUserCreated={fetchUsers} />
        {loading && <p>loading users...</p>}
        {error && <p>{error}</p>}
        <UserList users={users} />
      </section>

      <section id="discover">
        <h2>Discover</h2>
        <p>Discover users and explore what's new.</p>
      </section>
    </main>
  );
}

export default Home;
