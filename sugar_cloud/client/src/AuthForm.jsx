import { useState } from "react";
import { login, register, saveSession } from "./api";

export default function AuthForm({ onAuth }) {
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [errors, setErrors] = useState([]);

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setErrors([]);
    try {
      const data =
        mode === "login"
          ? await login({ email: form.email, password: form.password })
          : await register(form);
      saveSession(data);
      onAuth(data.user);
    } catch (err) {
      setErrors(err.errors || ["Something went wrong"]);
    }
  };

  return (
    <form className="treat-form" onSubmit={submit}>
      <h3>{mode === "login" ? "Sign in to Sugar Cloud" : "Create your account"}</h3>
      {mode === "register" && (
        <input name="name" placeholder="Your name" value={form.name} onChange={change} />
      )}
      <input name="email" type="email" placeholder="Email" value={form.email} onChange={change} />
      <input
        name="password"
        type="password"
        placeholder="Password (min 6 characters)"
        value={form.password}
        onChange={change}
      />
      {errors.length > 0 && (
        <ul className="form-errors">
          {errors.map((m, i) => (
            <li key={i}>{m}</li>
          ))}
        </ul>
      )}
      <div className="form-buttons">
        <button type="submit">{mode === "login" ? "Sign in" : "Register"}</button>
        <button
          type="button"
          onClick={() => {
            setMode(mode === "login" ? "register" : "login");
            setErrors([]);
          }}
        >
          {mode === "login" ? "Need an account?" : "Have an account?"}
        </button>
      </div>
    </form>
  );
}