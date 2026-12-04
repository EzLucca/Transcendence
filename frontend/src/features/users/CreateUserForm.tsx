import { useState } from "react";
import { registerUser } from "./usersApi";
import InputField from "../../components/ui/InputField";
import Button from "../../components/ui/Button";

function CreateUserForm() {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [dob, setDob] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [password, setPassword] = useState("");

  // handleSubmit runs when the user submit a form
  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    // prevent reload
    event.preventDefault();

    setError("");
    setLoading(true);

    try {
      // async function to make api call to create save user on database
      // otherwise will throw error
      await registerUser(username, email, firstName, lastName, dob, password);

      // Reset to empty
      setUsername("");
      setEmail("");
      setFirstName("");
      setLastName("");
      setDob("");
      setPassword("");
    } catch (e) {
      console.error(e);
      setError(String(e));
    } finally {
      setLoading(false);
    }
  };

  return (
    <form className="grid max-w-md gap-4" onSubmit={handleSubmit}>
      <InputField
        label="Username"
        type="text"
        placeholder="Username"
        value={username}
        onChange={(event) => setUsername(event.target.value)}
        required
      />

      <InputField
        label="Email"
        type="email"
        placeholder="Email"
        value={email}
        onChange={(event) => setEmail(event.target.value)}
        required
      />

      <InputField
        label="Password"
        type="password"
        placeholder="Password"
        autoComplete="new-password"
        value={password}
        onChange={(event) => setPassword(event.target.value)}
        required
      />

      <InputField
        label="First Name"
        type="text"
        placeholder="First Name"
        value={firstName}
        onChange={(event) => setFirstName(event.target.value)}
        required
      />

      <InputField
        label="Last Name"
        type="text"
        placeholder="Last Name"
        value={lastName}
        onChange={(event) => setLastName(event.target.value)}
        required
      />

      <InputField
        label="Date of Birth"
        type="date"
        placeholder="Date of Birth"
        value={dob}
        onChange={(event) => setDob(event.target.value)}
        required
      />

      <Button className="justify-self-start" type="submit" disabled={loading}>
        {loading ? "Registering..." : "Register"}
      </Button>

      {error && <p className="text-error">{error}</p>}
    </form>
  );
}

export default CreateUserForm;
