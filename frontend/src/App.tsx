import { useEffect, useState } from "react";
import "./App.css";

// TypeScript interface describing the JSON returned by Go.
// Similar to our User struct in Go.
interface User {
  id: number;
  username: string;
  email: string;
}

function App() {
  // Users returned by our backend.
  const [users, setUsers] = useState<User[]>([]);

  // Error message if an API request fails.
  const [error, setError] = useState("");

  // State for the registration form inputs.
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");

  // Fetch all users from the backend.
  // We keep this as its own function because we use it both
  // when the page loads and after registering a new user.
  const fetchUsers = () => {
    fetch("/api/users")
      .then((response) => {
        if (!response.ok) {
          throw new Error("Failed to fetch users");
        }

        // Convert the JSON response into JavaScript data.
        return response.json();
      })
      .then((data: User[]) => {
        setUsers(data);
      })
      .catch((error) => {
        setError(error.message);
      });
  };

  // Runs once when the component first mounts.
  useEffect(() => {
    fetchUsers();
    console.log("useEffect ran");
  }, []);

  // Called when the registration form is submitted.
  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    // Prevent the normal HTML form behavior of reloading the page.
    event.preventDefault();

    // Send the new user to our Go backend.
    fetch("/api/users", {
      method: "POST",

      // Tell the backend that the request body contains JSON.
      headers: {
        "Content-Type": "application/json",
      },

      // Convert our JavaScript object into JSON.
      body: JSON.stringify({
        username: username,
        email: email,
      }),
    })
      .then(async (response) => {
        //response.json returns a promise
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error);
        }

        // Clear the form after successful registration.
        setUsername("");
        setEmail("");

        // Fetch the users again so the new user appears in the list.
        fetchUsers();
      })
      .catch((error) => {
        setError(error.message);
      });
  };

  return (
    <main>
      <h1>Register User</h1>

      <form onSubmit={handleSubmit}>
        <input
          type="text"
          placeholder="Username"
          value={username}
          // Update username state whenever the input changes.
          onChange={(event) => setUsername(event.target.value)}
          required
        />

        <input
          type="email"
          placeholder="Email"
          value={email}
          // Update email state whenever the input changes.
          onChange={(event) => setEmail(event.target.value)}
          required
        />

        <button type="submit">Register</button>
      </form>

      {error && <p>{error}</p>}

      <h2>Registered Users</h2>

      <ul>
        {users.map((user) => (
          <li key={user.id}>
            {user.username} - {user.email}
          </li>
        ))}
      </ul>
    </main>
  );
}

export default App;
