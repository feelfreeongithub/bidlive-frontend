import useAuth from "../hooks/useAuth";

export default function Home() {
  const { user, loading, logout } = useAuth();

  return (
    <div className="flex flex-col gap-3">
      <h1 className="font-display text-3xl font-semibold tracking-tight">
        Live auctions
      </h1>
      {loading ? (
        <p className="text-sm text-stone-500">Checking login…</p>
      ) : user ? (
        <p className="text-sm">
          Logged in as <b>{user.name}</b> ({user.role}) ·{" "}
          <button onClick={logout} className="font-semibold text-brand">
            Log out
          </button>
        </p>
      ) : (
        <p className="text-sm text-stone-500">Not logged in</p>
      )}
    </div>
  );
}
