import { Link, NavLink } from "react-router-dom";

const navLinkClass = ({ isActive }) =>
  `flex min-h-11 items-center px-3 text-sm ${
    isActive
      ? "font-semibold text-stone-900"
      : "font-medium text-stone-600 hover:text-stone-900"
  }`;

export default function Navbar() {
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
          <NavLink to="/my/bids" className={navLinkClass}>
            My bids
          </NavLink>
          <NavLink to="/sell" className={navLinkClass}>
            Sell
          </NavLink>
          <NavLink to="/admin" className={navLinkClass}>
            Admin
          </NavLink>
        </nav>

        <div className="ml-auto">
          <Link
            to="/login"
            className="flex min-h-11 items-center rounded-lg bg-stone-900 px-4 text-sm font-semibold text-white hover:bg-stone-800"
          >
            Log in
          </Link>
        </div>
      </div>
    </header>
  );
}
