import { useState } from "react";
import { useLogin } from "../features/authentication/useLogin";
import { useRestAt } from "../hooks/useRestAt";
import { useTitle } from "../hooks/useTitle";

export default function LoginPage() {
  useTitle("Login");
  useRestAt("lock");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const { login, isLoading } = useLogin();

  const submit = (e) => {
    e.preventDefault();
    if (email && password) login({ email, password }, { onError: () => setPassword("") });
  };

  return (
    <div className="desk">
      <h1>Login</h1>
      <form className="form" onSubmit={submit}>
        <label htmlFor="login-email">
          Email
          <input
            id="login-email"
            type="email"
            autoComplete="username"
            placeholder="Enter email"
            value={email}
            disabled={isLoading}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </label>
        <label htmlFor="login-password">
          Password
          <input
            id="login-password"
            type="password"
            autoComplete="current-password"
            placeholder="Enter password"
            value={password}
            disabled={isLoading}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </label>
        <button className="btn" disabled={isLoading}>
          {isLoading ? "Logging in..." : "Login"}
        </button>
      </form>
    </div>
  );
}
