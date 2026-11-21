import { useState } from "react";
import Button from "../../components/ui/Button";
import InputField from "../../components/ui/InputField";

function LoginForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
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

      <Button className="bg-highlight" type="submit" disabled>
        Log in →
      </Button>
    </form>
  );
}

export default LoginForm;
