import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { registerUser } from "./usersApi";
import { useAuth } from "./AuthProvider";
import InputField from "../../components/ui/InputField";
import Button from "../../components/ui/Button";

type CreateUserFormProps = {
  onSuccess: () => void;
};

function CreateUserForm({ onSuccess }: CreateUserFormProps) {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [dob, setDob] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [password, setPassword] = useState("");
  const [accountCreated, setAccountCreated] = useState(false);
  const { login, loading: checkingLogin } = useAuth();
  const navigate = useNavigate();

  // handleSubmit runs when the user submit a form
  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    // prevent reload
    event.preventDefault();

    if (loading || checkingLogin) return;

    setError("");
    setLoading(true);

    try {
      // If login fails after registration, retry login without creating the account again.
      if (!accountCreated) {
        await registerUser(username, email, firstName, lastName, dob, password);
        setAccountCreated(true);
      }

      await login(email, password);
      setPassword("");
      navigate("/onboarding");
      onSuccess();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not continue. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form className="grid max-w-md gap-4" onSubmit={handleSubmit}>
      <fieldset disabled={loading || accountCreated} className="grid min-w-0 gap-4">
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
      </fieldset>

      {accountCreated && <p>Your account is created. Sign in to continue to onboarding.</p>}

      <Button className="justify-self-start" type="submit" disabled={loading || checkingLogin}>
        {loading ? "Please wait..." : accountCreated ? "Continue to onboarding" : "Register"}
      </Button>

      {error && (
        <p className="text-error" role="alert">
          {error}
        </p>
      )}
    </form>
  );
}

export default CreateUserForm;
