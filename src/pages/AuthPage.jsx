import { useState } from "react";
import { Link, Navigate, useLocation } from "react-router-dom";
import { Eye, EyeOff } from "lucide-react";
import useAuth from "../hooks/useAuth";
import { getRedirectPath } from "../utils/routes";
import useDocumentTitle from "../hooks/useDocumentTitle";

function Field({ id, label, ...inputProps }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-[13px] font-medium text-stone-700">
        {label}
      </label>
      <input
        id={id}
        {...inputProps}
        className="h-11 rounded-[10px] border border-stone-300 bg-white px-3.5 text-sm outline-none focus:border-transparent focus:ring-2 focus:ring-brand"
      />
    </div>
  );
}

function PasswordField({ id, label, ...inputProps }) {
  const [visible, setVisible] = useState(false);

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-[13px] font-medium text-stone-700">
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          type={visible ? "text" : "password"}
          {...inputProps}
          className="h-11 w-full rounded-[10px] border border-stone-300 bg-white pl-3.5 pr-11 text-sm outline-none focus:border-transparent focus:ring-2 focus:ring-brand"
        />
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? "Hide password" : "Show password"}
          aria-pressed={visible}
          className="absolute inset-y-0 right-0 flex w-11 items-center justify-center rounded-r-[10px] text-stone-500 hover:text-stone-800"
        >
          {visible ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
      </div>
    </div>
  );
}

function Check({ children }) {
  return (
    <div className="flex items-center gap-2.5">
      <svg
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        stroke="#FB923C"
        strokeWidth="2.2"
        strokeLinecap="round"
        aria-hidden="true"
      >
        <path d="M5 12l5 5L20 7" />
      </svg>
      {children}
    </div>
  );
}

export default function AuthPage() {
  const { user, login, signup } = useAuth();
  const location = useLocation();
  // The page the user wanted before being sent to login (if any)
  const from = location.state?.from?.pathname;

  const [mode, setMode] = useState("signup");
  const [role, setRole] = useState("bidder");
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const isSignup = mode === "signup";
  useDocumentTitle(isSignup ? "Sign up" : "Log in");

  // Logged in (already, or just now): send them to the right page for their role
  if (user) return <Navigate to={getRedirectPath(from, user.role)} replace />;

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const switchMode = (newMode) => {
    setMode(newMode);
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      if (isSignup) {
        await signup({ ...form, role });
      } else {
        await login(form.email, form.password);
      }
      // No navigate here: once `user` is set, the <Navigate> above redirects
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const tabClass = (active) =>
    `flex-1 min-h-11 rounded-[9px] text-sm font-semibold ${
      active ? "bg-white shadow-sm text-stone-900" : "text-stone-600"
    }`;

  const roleClass = (active) =>
    `flex flex-col items-start gap-1 rounded-xl border-[1.5px] px-3.5 py-3 text-left ${
      active ? "border-brand bg-brand-soft" : "border-stone-200 bg-white"
    }`;

  return (
    <div className="flex min-h-screen flex-wrap">
      {/* Brand panel */}
      <div className="flex flex-[1_1_440px] flex-col justify-between gap-10 bg-stone-900 px-14 py-12 text-stone-50">
        <Link to="/" className="flex items-center gap-2.5">
          <span className="flex h-7.5 w-7.5 items-center justify-center rounded-lg bg-brand">
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M14 4l6 6" />
              <path d="M10 8l6 6" />
              <path d="M12 6l-6 6 3 3 6-6" />
              <path d="M8 14l-5 5" />
            </svg>
          </span>
          <span className="font-display text-lg font-semibold">BidLive</span>
        </Link>

        <div className="flex max-w-105 flex-col gap-4">
          <span className="flex items-center gap-1.5 self-start rounded-full bg-stone-800 px-2.5 py-1 text-xs font-medium text-orange-300">
            <span className="h-1.5 w-1.5 rounded-full bg-orange-500" />{" "}
            Real-time auctions
          </span>
          <h1 className="font-display text-4xl font-semibold leading-[1.12] tracking-tight">
            Every bid, live.
            <br />
            Every second counts.
          </h1>
          <p className="text-[15px] leading-relaxed text-stone-300">
            Join as a bidder to win great items, or as a seller to run your own
            auctions.
          </p>
          <div className="mt-1.5 flex flex-col gap-2.5 text-sm text-stone-200">
            <Check>Live prices — no refreshing</Check>
            <Check>Instant alerts when you're outbid</Check>
            <Check>Every listing reviewed by our team</Check>
          </div>
        </div>

        <p className="text-xs text-stone-400">
          © {new Date().getFullYear()} BidLive
        </p>
      </div>

      {/* Form */}
      <div className="flex flex-[1_1_460px] items-center justify-center px-6 py-12">
        <div className="flex w-full max-w-100 flex-col gap-5">
          <div
            role="tablist"
            aria-label="Account"
            className="flex rounded-xl border border-stone-200 bg-stone-100 p-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={isSignup}
              onClick={() => switchMode("signup")}
              className={tabClass(isSignup)}
            >
              Sign up
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={!isSignup}
              onClick={() => switchMode("login")}
              className={tabClass(!isSignup)}
            >
              Log in
            </button>
          </div>

          <div className="flex flex-col gap-1">
            <h2 className="font-display text-2xl font-semibold tracking-tight">
              {isSignup ? "Create your account" : "Welcome back"}
            </h2>
            <p className="text-sm text-stone-600">
              {isSignup
                ? "It takes less than a minute."
                : "Log in to keep bidding."}
            </p>
          </div>

          <form
            onSubmit={handleSubmit}
            className="flex flex-col gap-4"
            noValidate
          >
            {isSignup && (
              <>
                <fieldset className="grid grid-cols-2 gap-2.5">
                  <legend className="mb-2 text-[13px] font-medium text-stone-700">
                    I want to
                  </legend>
                  <button
                    type="button"
                    aria-pressed={role === "bidder"}
                    onClick={() => setRole("bidder")}
                    className={roleClass(role === "bidder")}
                  >
                    <span className="text-sm font-semibold">Bid on items</span>
                    <span className="text-xs text-stone-600">
                      Join live auctions
                    </span>
                  </button>
                  <button
                    type="button"
                    aria-pressed={role === "seller"}
                    onClick={() => setRole("seller")}
                    className={roleClass(role === "seller")}
                  >
                    <span className="text-sm font-semibold">Sell items</span>
                    <span className="text-xs text-stone-600">
                      Run your own auctions
                    </span>
                  </button>
                </fieldset>
                <Field
                  id="name"
                  name="name"
                  label="Full name"
                  placeholder="John Doe"
                  value={form.name}
                  onChange={handleChange}
                  autoComplete="name"
                />
              </>
            )}

            <Field
              id="email"
              name="email"
              type="email"
              label="Email"
              placeholder="you@example.com"
              value={form.email}
              onChange={handleChange}
              autoComplete="email"
            />
            <PasswordField
              id="password"
              name="password"
              label="Password"
              placeholder={isSignup ? "At least 8 characters" : "••••••••"}
              value={form.password}
              onChange={handleChange}
              autoComplete={isSignup ? "new-password" : "current-password"}
            />

            {error && (
              <div
                role="alert"
                className="rounded-[10px] border border-red-200 bg-red-50 px-3 py-2.5 text-[13px] text-red-800"
              >
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="mt-1 min-h-11.5 rounded-[10px] bg-stone-900 text-sm font-semibold text-white hover:bg-stone-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting
                ? "Please wait…"
                : isSignup
                  ? `Create account as ${role}`
                  : "Log in"}
            </button>

            {isSignup && (
              <p className="text-center text-xs text-stone-500">
                Admin accounts are created by the BidLive team.
              </p>
            )}
          </form>
        </div>
      </div>
    </div>
  );
}
