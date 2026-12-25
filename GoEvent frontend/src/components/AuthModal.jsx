import React, { useEffect, useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { useNavigate } from "react-router-dom";
import { BsEye, BsEyeSlash } from "react-icons/bs";
import { MdClose } from "react-icons/md";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { login, register } from "../api/services";
import { DEMO_MODE, errorMessage } from "../api/client";

function PasswordInput({ id, value, onChange, onBlur, placeholder, autoComplete, invalid }) {
  const [visible, setVisible] = useState(false);
  const [capsLock, setCapsLock] = useState(false);
  const checkCaps = (e) => setCapsLock(e.getModifierState?.("CapsLock") || false);
  return (
    <>
      <div className="input-with-icon">
        <input
          id={id}
          name={id}
          className={`input ${invalid ? "invalid" : ""}`}
          type={visible ? "text" : "password"}
          value={value}
          onChange={onChange}
          onBlur={(e) => {
            setCapsLock(false);
            onBlur?.(e);
          }}
          onKeyDown={checkCaps}
          onKeyUp={checkCaps}
          placeholder={placeholder}
          autoComplete={autoComplete}
        />
        <button
          type="button"
          className="input-icon"
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? "Hide password" : "Show password"}
        >
          {visible ? <BsEyeSlash /> : <BsEye />}
        </button>
      </div>
      {capsLock && <span className="field-hint">Caps Lock is on</span>}
    </>
  );
}

function LoginForm({ onDone }) {
  const { signIn } = useAuth();
  const toast = useToast();
  const [form, setForm] = useState({ username: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    if (!form.username.trim() || !form.password) {
      setError("Please enter your username and password.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const res = await login(form.username.trim(), form.password);
      if (!res.success) {
        setError(res.message || "Invalid username or password");
        return;
      }
      signIn(res.data);
      toast.success(`Welcome back, ${res.data.name}!`);
      onDone();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const fill = (username, password) => setForm({ username, password });

  return (
    <form onSubmit={submit} className="auth-form" noValidate>
      <label className="field">
        <span className="field-label">Username</span>
        <input
          className="input"
          name="username"
          value={form.username}
          onChange={change}
          placeholder="Your username"
          autoComplete="username"
          autoFocus
        />
      </label>
      <label className="field">
        <span className="field-label">Password</span>
        <PasswordInput
          id="password"
          value={form.password}
          onChange={change}
          placeholder="Your password"
          autoComplete="current-password"
        />
      </label>
      {error && <div className="form-error">{error}</div>}
      <button className="btn btn-primary btn-block" disabled={busy}>
        {busy ? "Logging in…" : "Login"}
      </button>
      <div className="demo-accounts">
        <span>Try a demo account:</span>
        <button type="button" className="chip" onClick={() => fill("user", "user123")}>
          Customer
        </button>
        <button type="button" className="chip" onClick={() => fill("organizer", "organizer123")}>
          Organizer
        </button>
        {DEMO_MODE && (
          <button type="button" className="chip" onClick={() => fill("admin", "admin123")}>
            Admin
          </button>
        )}
      </div>
    </form>
  );
}

const emptyRegister = { username: "", email: "", password: "", repeatPassword: "", role: "" };

function validate(form) {
  const errors = {};
  if (form.username.trim().length < 3) errors.username = "Username must be at least 3 characters";
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(form.email.trim())) errors.email = "Please enter a valid email";
  if (form.password.length < 6) errors.password = "Password must be at least 6 characters";
  if (form.repeatPassword !== form.password) errors.repeatPassword = "Passwords do not match";
  if (!form.role) errors.role = "Please choose how you will use GoEvent";
  return errors;
}

function RegisterForm({ onRegistered }) {
  const toast = useToast();
  const [form, setForm] = useState(emptyRegister);
  const [touched, setTouched] = useState({});
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const errors = validate(form);
  const show = (name) => touched[name] && errors[name];

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  const blur = (e) => setTouched({ ...touched, [e.target.name]: true });

  const submit = async (e) => {
    e.preventDefault();
    setTouched({ username: true, email: true, password: true, repeatPassword: true, role: true });
    if (Object.keys(errors).length) return;
    setBusy(true);
    setError("");
    try {
      const res = await register({
        name: form.username.trim(),
        email: form.email.trim(),
        password: form.password,
        role: form.role,
      });
      if (!res.success) {
        setError(res.message);
        return;
      }
      toast.success("Account created! Please log in.");
      onRegistered(form.username.trim());
      setForm(emptyRegister);
      setTouched({});
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="auth-form" noValidate>
      <label className="field">
        <span className="field-label">Username</span>
        <input
          className={`input ${show("username") ? "invalid" : ""}`}
          name="username"
          value={form.username}
          onChange={change}
          onBlur={blur}
          placeholder="Choose a username"
          autoComplete="username"
          autoFocus
        />
        {show("username") && <span className="field-error">{errors.username}</span>}
      </label>
      <label className="field">
        <span className="field-label">Email</span>
        <input
          className={`input ${show("email") ? "invalid" : ""}`}
          type="email"
          name="email"
          value={form.email}
          onChange={change}
          onBlur={blur}
          placeholder="you@example.com"
          autoComplete="email"
        />
        {show("email") && <span className="field-error">{errors.email}</span>}
      </label>
      <div className="field-row">
        <label className="field">
          <span className="field-label">Password</span>
          <PasswordInput
            id="password"
            value={form.password}
            onChange={change}
            onBlur={blur}
            placeholder="Min. 6 characters"
            autoComplete="new-password"
            invalid={show("password")}
          />
          {show("password") && <span className="field-error">{errors.password}</span>}
        </label>
        <label className="field">
          <span className="field-label">Confirm password</span>
          <PasswordInput
            id="repeatPassword"
            value={form.repeatPassword}
            onChange={change}
            onBlur={blur}
            placeholder="Repeat password"
            autoComplete="new-password"
            invalid={show("repeatPassword")}
          />
          {show("repeatPassword") && <span className="field-error">{errors.repeatPassword}</span>}
        </label>
      </div>
      <div className="field">
        <span className="field-label">I want to</span>
        <div className="role-picker">
          {[
            { value: "user", title: "Book venues", text: "Plan and book events" },
            { value: "organizer", title: "List my venues", text: "Manage venues & bookings" },
          ].map((r) => (
            <label key={r.value} className={`role-option ${form.role === r.value ? "selected" : ""}`}>
              <input
                type="radio"
                name="role"
                value={r.value}
                checked={form.role === r.value}
                onChange={(e) => {
                  change(e);
                  setTouched({ ...touched, role: true });
                }}
              />
              <strong>{r.title}</strong>
              <small>{r.text}</small>
            </label>
          ))}
        </div>
        {show("role") && <span className="field-error">{errors.role}</span>}
      </div>
      {error && <div className="form-error">{error}</div>}
      <button className="btn btn-primary btn-block" disabled={busy}>
        {busy ? "Creating account…" : "Create account"}
      </button>
    </form>
  );
}

export default function AuthModal() {
  const { authOpen, closeAuth, authTab, setAuthTab, user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (user && authOpen) closeAuth();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  return (
    <Dialog.Root open={authOpen} onOpenChange={(o) => !o && closeAuth()}>
      <Dialog.Portal>
        <Dialog.Overlay className="modal-overlay" />
        <Dialog.Content className="modal modal-auth">
          <Dialog.Title className="sr-only">{authTab === "login" ? "Login" : "Register"}</Dialog.Title>
          <Dialog.Description className="sr-only">Login or create a GoEvent account</Dialog.Description>
          <Dialog.Close asChild>
            <button className="icon-btn auth-close" aria-label="Close">
              <MdClose size={20} />
            </button>
          </Dialog.Close>
          <div className="auth-brand">
            Go<span>Event</span>
          </div>
          <div className="tabs" role="tablist">
            <button
              role="tab"
              aria-selected={authTab === "login"}
              className={`tab ${authTab === "login" ? "active" : ""}`}
              onClick={() => setAuthTab("login")}
            >
              Login
            </button>
            <button
              role="tab"
              aria-selected={authTab === "register"}
              className={`tab ${authTab === "register" ? "active" : ""}`}
              onClick={() => setAuthTab("register")}
            >
              Register
            </button>
          </div>
          {authTab === "login" ? (
            <LoginForm
              onDone={() => {
                closeAuth();
                navigate("/dashboard");
              }}
            />
          ) : (
            <RegisterForm onRegistered={() => setAuthTab("login")} />
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
