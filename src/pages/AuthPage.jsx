import { Link } from "react-router-dom";

export default function AuthPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-3">
      <h1 className="font-display text-2xl font-semibold">Sign up / Log in</h1>
      <Link
        to="/"
        className="text-sm font-medium text-brand hover:text-brand-dark"
      >
        ← Back to auctions
      </Link>
    </div>
  );
}
