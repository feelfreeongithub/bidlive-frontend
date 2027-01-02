import { useState } from "react";
import { Search, Users } from "lucide-react";
import toast from "react-hot-toast";
import useApi from "../../hooks/useApi";
import { getUsers, toggleBlockUser } from "../../api/admin";
import EmptyState from "../ui/EmptyState";
import { formatDateTime, getInitials } from "../../utils/format";

const ROLES = [
  { value: "", label: "All roles" },
  { value: "bidder", label: "Bidders" },
  { value: "seller", label: "Sellers" },
  { value: "admin", label: "Admins" },
];

export default function UsersTable({ onChange }) {
  const [role, setRole] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [busyId, setBusyId] = useState(null);

  const { data, loading, error, reload } = useApi(
    () =>
      getUsers({
        role: role || undefined,
        search: search || undefined,
        limit: 50,
      }),
    `${role}|${search}`,
  );
  const users = data?.users || [];

  const handleToggle = async (user) => {
    const action = user.isBlocked ? "Unblock" : "Block";
    if (
      !user.isBlocked &&
      !window.confirm(`Block ${user.name}? They will be logged out.`)
    )
      return;

    setBusyId(user._id);
    try {
      const res = await toggleBlockUser(user._id);
      toast.success(res.message || `${action}ed`);
      reload();
      onChange();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-display text-[28px] font-semibold tracking-tight">
          Users
        </h1>
        <p className="text-sm text-stone-600">
          Search, filter and block accounts.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        <form
          role="search"
          onSubmit={(e) => {
            e.preventDefault();
            setSearch(searchInput.trim());
          }}
          className="relative flex-[1_1_260px]"
        >
          <label htmlFor="user-search" className="sr-only">
            Search users
          </label>
          <Search
            size={16}
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400"
          />
          <input
            id="user-search"
            type="search"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Name or email, then Enter"
            className="h-10 w-full rounded-[10px] border border-stone-300 bg-white pl-10 pr-3.5 text-sm outline-none focus:border-transparent focus:ring-2 focus:ring-brand"
          />
        </form>
        <label htmlFor="role" className="sr-only">
          Role
        </label>
        <select
          id="role"
          value={role}
          onChange={(e) => setRole(e.target.value)}
          className="h-10 rounded-[10px] border border-stone-300 bg-white px-2.5 text-[13px]"
        >
          {ROLES.map((r) => (
            <option key={r.value} value={r.value}>
              {r.label}
            </option>
          ))}
        </select>
      </div>

      {error ? (
        <p
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800"
        >
          {error}{" "}
          <button onClick={reload} className="font-semibold underline">
            Try again
          </button>
        </p>
      ) : loading && !data ? (
        <div className="h-64 animate-pulse rounded-2xl bg-stone-200" />
      ) : users.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No users found"
          message="Try a different name, email or role."
        />
      ) : (
        <div
          className={`overflow-x-auto rounded-2xl border border-stone-200 bg-white ${loading ? "opacity-60" : ""}`}
        >
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="border-b border-stone-200 text-xs text-stone-500">
              <tr>
                <th scope="col" className="px-4 py-3 font-medium">
                  User
                </th>
                <th scope="col" className="px-4 py-3 font-medium">
                  Role
                </th>
                <th scope="col" className="px-4 py-3 font-medium">
                  Status
                </th>
                <th scope="col" className="px-4 py-3 font-medium">
                  Joined
                </th>
                <th scope="col" className="px-4 py-3 font-medium">
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {users.map((u) => (
                <tr key={u._id}>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-stone-100 text-xs font-semibold text-stone-600">
                        {getInitials(u.name)}
                      </div>
                      <div className="min-w-0">
                        <p className="truncate font-medium">{u.name}</p>
                        <p className="truncate text-xs text-stone-500">
                          {u.email}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 capitalize">{u.role}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                        u.isBlocked
                          ? "bg-red-50 text-red-700"
                          : "bg-green-50 text-green-700"
                      }`}
                    >
                      {u.isBlocked ? "Blocked" : "Active"}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-stone-600">
                    {formatDateTime(u.createdAt)}
                  </td>
                  <td className="px-4 py-3 text-right">
                    {u.role !== "admin" && (
                      <button
                        type="button"
                        onClick={() => handleToggle(u)}
                        disabled={busyId === u._id}
                        className={`h-8 rounded-lg px-3 text-[13px] font-medium disabled:opacity-60 ${
                          u.isBlocked
                            ? "border border-stone-300 hover:bg-stone-100"
                            : "text-red-700 hover:bg-red-50"
                        }`}
                      >
                        {u.isBlocked ? "Unblock" : "Block"}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
