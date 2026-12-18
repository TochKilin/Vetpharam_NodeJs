import { useState } from "react";
import {
  ArrowLeft,
  ArrowUpRight,
  BriefcaseMedical,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { send } from "../api";

function Login({ onLogin }) {
  const initialToken = new URLSearchParams(window.location.search).get(
    "resetToken",
  );
  const [mode, setMode] = useState(initialToken ? "reset" : "login");
  const resetToken = initialToken || "";
  const [form, setForm] = useState({ username: "", password: "" });
  const [registration, setRegistration] = useState({
    full_name: "",
    username: "",
    email: "",
    password: "",
  });
  const [email, setEmail] = useState("");
  const [resetLink, setResetLink] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);

  const isLogin = mode === "login";
  const isRegister = mode === "register";
  const isForgot = mode === "forgot";
  const isReset = mode === "reset";
  const isSent = mode === "sent";

  async function submit(event) {
    event.preventDefault();
    setError("");
    setNotice("");
    setBusy(true);

    try {
      if (isLogin) {
        onLogin(await send("/auth/login", "POST", form));
      } else if (isRegister) {
        onLogin(await send("/auth/register", "POST", registration));
      } else if (isForgot) {
        const result = await send("/auth/forgot-password", "POST", { email });
        setResetLink(result.resetUrl || "");
        setMode("sent");
      } else if (isReset) {
        if (newPassword !== confirmPassword) {
          setError("The passwords do not match.");
          return;
        }
        await send("/auth/reset-password", "POST", {
          token: resetToken,
          new_password: newPassword,
        });
        window.history.replaceState({}, "", window.location.pathname);
        setMode("login");
        setForm({ username: "", password: "" });
        setNotice("Your password was reset. Sign in with your new password.");
      }
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  }

  function showMode(nextMode) {
    setMode(nextMode);
    setError("");
    setNotice("");
    if (nextMode !== "sent") setResetLink("");
    if (nextMode !== "reset" && resetToken) {
      window.history.replaceState({}, "", window.location.pathname);
    }
  }

  return (
    <div className="login">
      <div className="login-aside">
        <div className="brand">
          <div className="brand-mark">
            <BriefcaseMedical size={19} />
          </div>
          <span>
            vet<span className="brand-green">pharma</span>
            <small>OPERATIONS</small>
          </span>
        </div>
        <div className="login-story">
          <div className="eyebrow">
            <Sparkles size={13} /> CARE, WITHOUT THE CHAOS
          </div>
          <h1>
            Good health starts
            <br />
            behind the counter.
          </h1>
          <p>
            One calm place to manage your pharmacy, care for your community, and
            keep every detail in order.
          </p>
          <div className="story-stats">
            <div>
              <b>All in one place</b>
              <span>Stock · Sales · Suppliers</span>
            </div>
            <div>
              <b>Made for your team</b>
              <span>Simple, secure workflows</span>
            </div>
          </div>
        </div>
        <div className="login-aside-foot">
          A little more care in every detail.
        </div>
      </div>

      <div className="login-panel">
        <form onSubmit={submit} className="login-form">
          <div className="form-symbol">
            <BriefcaseMedical size={21} />
          </div>
          <div className="eyebrow">
            {isRegister
              ? "GET STARTED"
              : isForgot || isReset
                ? "ACCOUNT RECOVERY"
                : "WELCOME BACK"}
          </div>
          <h2>
            {isRegister
              ? "Create your account"
              : isForgot
                ? "Forgot your password?"
                : isReset
                  ? "Set a new password"
                  : isSent
                    ? "Check your email"
                    : "Sign in to your workspace"}
          </h2>
          <p>
            {isRegister
              ? "Create an account to get started with VetPharma."
              : isForgot
                ? "Enter your account email and we’ll send a reset link."
                : isReset
                  ? "Choose a new password for your account."
                  : isSent
                    ? "If an account exists for that email, a reset link has been sent."
                    : "Enter your details to continue to VetPharma."}
          </p>

          {notice && <div className="success-box">{notice}</div>}
          {error && <div className="error-box">{error}</div>}

          {!isSent && (
            <>
              {isRegister && (
                <label>
                  Full name
                  <input
                    required
                    autoComplete="name"
                    value={registration.full_name}
                    onChange={(event) =>
                      setRegistration({
                        ...registration,
                        full_name: event.target.value,
                      })
                    }
                    placeholder="Your name"
                  />
                </label>
              )}

              {isLogin && (
                <>
                  <label>
                    Username or email
                    <input
                      required
                      autoComplete="username"
                      value={form.username}
                      onChange={(event) =>
                        setForm({ ...form, username: event.target.value })
                      }
                      placeholder="you@pharmacy.com"
                    />
                  </label>
                  <label>
                    Password
                    <input
                      required
                      type="password"
                      autoComplete="current-password"
                      value={form.password}
                      onChange={(event) =>
                        setForm({ ...form, password: event.target.value })
                      }
                      placeholder="Enter your password"
                    />
                  </label>
                  <button
                    type="button"
                    className="auth-forgot"
                    onClick={() => showMode("forgot")}
                  >
                    Forgot password?
                  </button>
                </>
              )}

              {isRegister && (
                <>
                  <label>
                    Username
                    <input
                      required
                      minLength={3}
                      autoComplete="username"
                      value={registration.username}
                      onChange={(event) =>
                        setRegistration({
                          ...registration,
                          username: event.target.value,
                        })
                      }
                      placeholder="Choose a username"
                    />
                  </label>
                  <label>
                    Email
                    <input
                      required
                      type="email"
                      autoComplete="email"
                      value={registration.email}
                      onChange={(event) =>
                        setRegistration({
                          ...registration,
                          email: event.target.value,
                        })
                      }
                      placeholder="you@pharmacy.com"
                    />
                  </label>
                  <label>
                    Password
                    <input
                      required
                      type="password"
                      minLength={6}
                      autoComplete="new-password"
                      value={registration.password}
                      onChange={(event) =>
                        setRegistration({
                          ...registration,
                          password: event.target.value,
                        })
                      }
                      placeholder="At least 6 characters"
                    />
                  </label>
                </>
              )}

              {isForgot && (
                <label>
                  Account email
                  <input
                    required
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    placeholder="you@pharmacy.com"
                  />
                </label>
              )}

              {isReset && (
                <>
                  <label>
                    New password
                    <input
                      required
                      type="password"
                      minLength={6}
                      autoComplete="new-password"
                      value={newPassword}
                      onChange={(event) => setNewPassword(event.target.value)}
                      placeholder="At least 6 characters"
                    />
                  </label>
                  <label>
                    Confirm new password
                    <input
                      required
                      type="password"
                      minLength={6}
                      autoComplete="new-password"
                      value={confirmPassword}
                      onChange={(event) =>
                        setConfirmPassword(event.target.value)
                      }
                      placeholder="Enter the new password again"
                    />
                  </label>
                </>
              )}

              <button className="btn btn-primary login-submit" disabled={busy}>
                {busy
                  ? "Please wait…"
                  : isLogin
                    ? "Sign in"
                    : isRegister
                      ? "Create account"
                      : isForgot
                        ? "Send reset link"
                        : "Reset password"}
                <ArrowUpRight size={16} />
              </button>
            </>
          )}

          {isSent && (
            <>
              <div className="reset-sent-icon">
                <ShieldCheck size={20} />
              </div>
              {resetLink && (
                <a className="dev-reset-link" href={resetLink}>
                  Open password reset link
                  <ArrowUpRight size={14} />
                </a>
              )}
            </>
          )}

          {isForgot || isReset || isSent ? (
            <button
              type="button"
              className="auth-switch"
              onClick={() => showMode("login")}
            >
              <ArrowLeft size={13} /> Back to sign in
            </button>
          ) : (
            <button
              type="button"
              className="auth-switch"
              disabled={busy}
              onClick={() => showMode(isLogin ? "register" : "login")}
            >
              {isLogin
                ? "New to VetPharma? Create an account"
                : "Already have an account? Sign in"}
            </button>
          )}

          <div className="login-note">
            <ShieldCheck size={15} /> Your information is protected and
            encrypted.
          </div>
        </form>
        <div className="login-copyright">
          © 2025 VetPharma · Pharmacy operations, made thoughtful.
        </div>
      </div>
    </div>
  );
}

export default Login;
