import { startTransition, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { Gavel, LogOut, Menu, X } from "lucide-react";
import useAuth from "../../hooks/useAuth";
import { getInitials } from "../../utils/format";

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

function UserBadge({ user }) {
  return (
    <div className="flex items-center gap-3">
      <div className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-tint text-sm font-semibold text-brand-dark">
        {getInitials(user.name)}
      </div>
      <div className="leading-tight">
        <p className="text-sm font-semibold">{user.name}</p>
        <p className="text-xs capitalize text-stone-500">{user.role}</p>
      </div>
    </div>
  );
}

export default function Navbar() {
  const { user, loading, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const links = [
    { to: "/", label: "Live auctions", end: true },
    ...(LINKS_BY_ROLE[user?.role] || []),
  ];
  const close = () => setOpen(false);

  const handleLogout = () => {
    close();
    startTransition(() => {
      navigate("/", { replace: true });
      logout();
    });
  };

  return (
    <header className="border-b border-stone-200 bg-white">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-8 px-6">
        <Link to="/" onClick={close} className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-[10px] bg-stone-900 text-brand">
            <Gavel size={18} />
          </span>
          <span className="font-display text-xl font-semibold tracking-tight">
            BidLive
          </span>
        </Link>

        {/* Desktop links */}
        <nav aria-label="Main" className="hidden items-center gap-7 md:flex">
          {links.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.end}
              className={({ isActive }) =>
                `text-[15px] ${isActive ? "font-semibold text-stone-900" : "font-medium text-stone-600 hover:text-stone-900"}`
              }
            >
              {l.label}
            </NavLink>
          ))}
        </nav>

        {/* Desktop user area */}
        <div className="ml-auto hidden items-center gap-4 md:flex">
          {loading ? (
            <div className="h-9 w-36 animate-pulse rounded-full bg-stone-100" />
          ) : user ? (
            <>
              <UserBadge user={user} />
              <button
                type="button"
                onClick={handleLogout}
                aria-label="Log out"
                className="rounded-lg p-2 text-stone-500 hover:bg-stone-100 hover:text-stone-900"
              >
                <LogOut size={18} />
              </button>
            </>
          ) : (
            <Link
              to="/login"
              className="flex h-10 items-center rounded-[10px] bg-stone-900 px-4 text-sm font-semibold text-white hover:bg-stone-800"
            >
              Log in
            </Link>
          )}
        </div>

        {/* Mobile menu button */}
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? "Close menu" : "Open menu"}
          className="ml-auto rounded-lg p-2 text-stone-700 hover:bg-stone-100 md:hidden"
        >
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {/* Mobile menu */}
      {open && (
        <div
          id="mobile-menu"
          className="border-t border-stone-200 px-6 pb-5 pt-3 md:hidden"
        >
          <nav aria-label="Main" className="flex flex-col gap-1">
            {links.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                end={l.end}
                onClick={close}
                className={({ isActive }) =>
                  `rounded-lg px-3 py-2.5 text-[15px] ${isActive ? "bg-stone-100 font-semibold" : "font-medium text-stone-600"}`
                }
              >
                {l.label}
              </NavLink>
            ))}
          </nav>

          <div className="mt-3 border-t border-stone-100 pt-4">
            {user ? (
              <div className="flex items-center justify-between">
                <UserBadge user={user} />
                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-stone-600 hover:bg-stone-100"
                >
                  <LogOut size={16} /> Log out
                </button>
              </div>
            ) : (
              !loading && (
                <Link
                  to="/login"
                  onClick={close}
                  className="flex h-11 items-center justify-center rounded-[10px] bg-stone-900 text-sm font-semibold text-white"
                >
                  Log in
                </Link>
              )
            )}
          </div>
        </div>
      )}
    </header>
  );
}
