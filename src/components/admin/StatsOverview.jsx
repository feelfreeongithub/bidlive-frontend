import { ArrowRight } from "lucide-react";

const STATUS_ROWS = [
  { key: "live", label: "Live", color: "bg-red-500" },
  { key: "approved", label: "Upcoming", color: "bg-blue-500" },
  { key: "pending", label: "Pending", color: "bg-amber-500" },
  { key: "ended", label: "Ended", color: "bg-stone-400" },
  { key: "rejected", label: "Rejected", color: "bg-stone-300" },
];

function StatCard({ label, value, sub, onClick, highlight }) {
  const Tag = onClick ? "button" : "div";
  return (
    <Tag
      type={onClick ? "button" : undefined}
      onClick={onClick}
      className={`flex flex-col gap-1 rounded-2xl border bg-white p-5 text-left ${
        highlight ? "border-brand/40 ring-1 ring-brand/20" : "border-stone-200"
      } ${onClick ? "hover:border-stone-400" : ""}`}
    >
      <span className="flex items-center justify-between text-xs font-medium text-stone-500">
        {label} {onClick && <ArrowRight size={14} />}
      </span>
      <span className="font-display text-3xl font-semibold tabular-nums">
        {value}
      </span>
      {sub && <span className="text-xs text-stone-500">{sub}</span>}
    </Tag>
  );
}

export default function StatsOverview({ stats, onGoTo }) {
  const { data, loading, error, reload } = stats;

  if (error) {
    return (
      <p
        role="alert"
        className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800"
      >
        {error}{" "}
        <button onClick={reload} className="font-semibold underline">
          Try again
        </button>
      </p>
    );
  }

  if (loading && !data) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className="h-28 animate-pulse rounded-2xl bg-stone-200"
          />
        ))}
      </div>
    );
  }

  const { auctions, users, bids } = data.stats;

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-display text-[28px] font-semibold tracking-tight">
          Overview
        </h1>
        <p className="text-sm text-stone-600">
          What's happening on BidLive right now.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Live auctions" value={auctions.live} />
        <StatCard
          label="Pending review"
          value={auctions.pending}
          onClick={() => onGoTo("approvals")}
          highlight={auctions.pending > 0}
        />
        <StatCard label="Total bids" value={bids.total} />
        <StatCard
          label="Users"
          value={users.total}
          sub={`${users.bidder} bidders · ${users.seller} sellers · ${users.blocked} blocked`}
          onClick={() => onGoTo("users")}
        />
      </div>

      <section className="rounded-2xl border border-stone-200 bg-white p-5">
        <h2 className="mb-4 text-sm font-semibold">
          Auctions by status · {auctions.total} total
        </h2>
        <ul className="flex flex-col gap-3">
          {STATUS_ROWS.map(({ key, label, color }) => {
            const count = auctions[key];
            const pct = auctions.total ? (count / auctions.total) * 100 : 0;
            return (
              <li
                key={key}
                className="grid grid-cols-[80px_1fr_32px] items-center gap-3 text-sm"
              >
                <span className="text-stone-600">{label}</span>
                <div className="h-2 overflow-hidden rounded-full bg-stone-100">
                  <div
                    className={`h-full rounded-full ${color}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <span className="text-right font-medium tabular-nums">
                  {count}
                </span>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}
