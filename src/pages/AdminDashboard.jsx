import { useSearchParams } from "react-router-dom";
import { ClipboardCheck, LayoutDashboard, Users } from "lucide-react";
import useApi from "../hooks/useApi";
import { getStats } from "../api/admin";
import StatsOverview from "../components/admin/StatsOverview";
import ApprovalsList from "../components/admin/ApprovalsList";
import UsersTable from "../components/admin/UsersTable";
import useDocumentTitle from "../hooks/useDocumentTitle";

const TABS = [
  { value: "overview", label: "Overview", icon: LayoutDashboard },
  { value: "approvals", label: "Approvals", icon: ClipboardCheck },
  { value: "users", label: "Users", icon: Users },
];

export default function AdminDashboard() {
  useDocumentTitle("Admin");
  const [searchParams, setSearchParams] = useSearchParams();
  const requested = searchParams.get("tab");
  const tab = TABS.some((t) => t.value === requested) ? requested : "overview";

  // Stats live here so the sidebar badge and overview share them
  const stats = useApi(() => getStats(), "admin-stats");
  const pending = stats.data?.stats?.auctions?.pending ?? 0;

  const goTo = (value) =>
    setSearchParams(value === "overview" ? {} : { tab: value });

  return (
    <div className="grid items-start gap-8 lg:grid-cols-[200px_1fr]">
      <nav
        aria-label="Admin"
        className="flex gap-1 overflow-x-auto lg:flex-col"
      >
        {TABS.map(({ value, label, icon: Icon }) => (
          <button
            key={value}
            type="button"
            onClick={() => goTo(value)}
            aria-current={tab === value ? "page" : undefined}
            className={`flex h-10 shrink-0 items-center gap-2.5 rounded-[10px] px-3 text-sm ${
              tab === value
                ? "bg-stone-900 font-semibold text-white"
                : "font-medium text-stone-600 hover:bg-stone-100 hover:text-stone-900"
            }`}
          >
            <Icon size={16} />
            {label}
            {value === "approvals" && pending > 0 && (
              <span className="ml-auto rounded-full bg-brand px-1.5 text-[11px] font-semibold text-white">
                {pending}
              </span>
            )}
          </button>
        ))}
      </nav>

      <div className="min-w-0">
        {tab === "overview" && <StatsOverview stats={stats} onGoTo={goTo} />}
        {tab === "approvals" && <ApprovalsList onChange={stats.reload} />}
        {tab === "users" && <UsersTable onChange={stats.reload} />}
      </div>
    </div>
  );
}
