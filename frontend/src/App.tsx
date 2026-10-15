import { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import UserForm from "./UserForm";
import UserList from "./UserList";
import { getUsers } from "./api/Users";
import type { User } from "./User";
import "./App.css";
import NavigationBar from "./NavigationBar.tsx";

function App() {
  // React hook that store value and update it
  // users = [] list of users and setUsers will update;
  // error = '' clean the previous and in case of error
  // setError will update the error value
  const [users, setUsers] = useState<User[]>([]);
  const [error, setError] = useState("");

  // async means this function will work with a promise
  // because it need to wait for something like a API request

  const fetchUsers = async () => {
    try {
      setError(""); // clean any old error

      // getUsers() calls the api that might take long time
      // So await wait until the getUsers give the result
      const data = await getUsers();

      // update the data fetched as the users state
      setUsers(data);
    } catch (error) {
      setError("Failed to fetch users");
    }
  };

  // Effect let a component connect to and synchronize with external systems
  // will run this code after the component change
  // the [] means that it will run the effect once when the
  // component is first mounted
  useEffect(() => {
    fetchUsers();
  }, []);

  return (
    <div className="app-shell">
      <main className="main-content">
        <section id="home-section" className="page-section">
          <h1>Register User</h1>
          <UserForm onUserCreated={fetchUsers} />
          {error && <p className="error-message">{error}</p>}
          <UserList users={users} />
        </section>

        <section id="discover-section" className="page-section">
          <h2>Discover</h2>
          <p>Discover users and explore what's new.</p>

          {/* Add your discovery content here */}
        </section>
      </main>

      <NavigationBar />
    </div>
  );
}

export default App;

