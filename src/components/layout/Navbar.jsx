import { Link, NavLink, useNavigate } from "react-router-dom";
import useAuth from "../../hooks/useAuth";
import { LogOut } from "lucide-react";
import { getInitials } from "../../utils/format";
import { startTransition } from "react";

const LINKS_BY_ROLE = {
  bidder: [
    { to: "/my/bids", label: "My bids" },
    { to: "/my/won", label: "Won" },
  ],
  seller: [
    { to: "/my/auctions", label: "My auctions" },
    { to: "/sell", label: "Sell" },
  ],
  admin: [{ to: "/admin", label: "Admin" }],
};

const navLinkClass = ({ isActive }) =>
  `flex min-h-11 items-center px-3 text-sm ${
    isActive
      ? "font-semibold text-stone-900"
      : "font-medium text-stone-600 hover:text-stone-900"
  }`;

export default function Navbar() {
  const { user, loading, logout } = useAuth();
  const navigate = useNavigate();
  const roleLinks = user ? LINKS_BY_ROLE[user.role] || [] : [];

  const handleLogout = () => {
    startTransition(() => {
      navigate("/", { replace: true });
      logout();
    });
  };

  return (
    <header className="border-b border-stone-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-7 px-6 py-2.5">
        <Link to="/" className="flex items-center gap-2.5">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-stone-900">
            <svg
              width="15"
              height="15"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#FB923C"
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
          <span className="font-display text-[17px] font-semibold tracking-tight">
            BidLive
          </span>
        </Link>

        <nav aria-label="Main" className="flex flex-wrap gap-0.5">
          <NavLink to="/" end className={navLinkClass}>
            Live auctions
          </NavLink>
          {roleLinks.map((link) => (
            <NavLink key={link.to} to={link.to} className={navLinkClass}>
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className="ml-auto flex items-center">
          {loading ? (
            <span
              className="h-8 w-32 animate-pulse rounded-lg bg-stone-100"
              aria-label="Loading account"
            />
          ) : user ? (
            <div className="flex items-center gap-2.5 border-l border-stone-200 pl-3">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-orange-200 text-xs font-semibold text-brand-dark">
                {getInitials(user.name)}
              </span>
              <span className="flex flex-col leading-tight">
                <span className="text-[13px] font-semibold">{user.name}</span>
                <span className="text-xs capitalize text-stone-500">
                  {user.role}
                </span>
              </span>
              <button
                type="button"
                onClick={handleLogout}
                aria-label="Log out"
                title="Log out"
                className="ml-1 flex h-11 w-11 items-center justify-center rounded-lg text-stone-500 hover:bg-stone-100 hover:text-stone-900"
              >
                <LogOut size={18} />
              </button>
            </div>
          ) : (
            <Link
              to="/login"
              className="flex min-h-11 items-center rounded-lg bg-stone-900 px-4 text-sm font-semibold text-white hover:bg-stone-800"
            >
              Log in
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
