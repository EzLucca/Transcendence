import { useState } from "react";
import Button from "../../components/ui/Button";
import InputField from "../../components/ui/InputField";
import { useAuth } from "./AuthProvider";

type LoginFormProps = {
  onSuccess: () => void;
};

function LoginForm({ onSuccess }: LoginFormProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const { login, loading, error: authError } = useAuth();

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    // Wait for the initial login check and prevent duplicate submissions.
    if (loading || submitting) {
      return;
    }

    setError("");
    setSubmitting(true);

    try {
      // Login updates the shared user state through AuthProvider.
      await login(email, password);
      setPassword("");
      onSuccess();
    } catch (error) {
      setError(error instanceof Error ? error.message : "Failed to log in");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form className="grid gap-4" onSubmit={handleSubmit}>
      <InputField
        label="Email"
        type="email"
        placeholder="you@email.com"
        autoComplete="username"
        value={email}
        onChange={(event) => setEmail(event.target.value)}
        required
      />

      <InputField
        label="Password"
        type="password"
        autoComplete="current-password"
        value={password}
        onChange={(event) => setPassword(event.target.value)}
        required
      />

      <Button className="bg-highlight" type="submit" disabled={loading || submitting}>
        {loading ? "Checking login..." : submitting ? "Logging in..." : "Log in →"}
      </Button>

      {(error || authError) && (
        <p className="text-error" role="alert">
          {error || authError}
        </p>
      )}
    </form>
  );
}

export default LoginForm;
