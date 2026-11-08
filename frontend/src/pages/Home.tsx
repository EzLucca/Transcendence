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
    <main className="mx-auto w-full max-w-5xl px-5 pb-12 pt-24 text-center">
      <section id="home" className="pb-8 pt-4">
        <h1 className="mb-8 mt-5 text-4xl tracking-tight sm:text-5xl">Register User</h1>
        <CreateUserForm onUserCreated={fetchUsers} />
        {loading && <p>loading users...</p>}
        {error && <p className="mt-3 text-red-600">{error}</p>}
        <UserList users={users} />
      </section>

      <section id="discover" className="min-h-[80vh] scroll-mt-6 border-t border-black py-8">
        <h2 className="mb-2 text-2xl leading-tight">Discover</h2>
        <p>Discover users and explore what's new.</p>
      </section>
    </main>
  );
}

export default Home;
