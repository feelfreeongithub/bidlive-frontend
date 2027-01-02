import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Gavel, ImageOff } from "lucide-react";
import useApi from "../hooks/useApi";
import useSocket from "../hooks/useSocket";
import { getMyBids } from "../api/me";
import EmptyState from "../components/ui/EmptyState";
import { formatDateTime, formatPrice } from "../utils/format";
import useDocumentTitle from "../hooks/useDocumentTitle";

const TABS = [
  { value: "active", label: "Active" },
  { value: "ended", label: "Ended" },
];

// myStatus comes from the backend
const STATE = {
  winning: { label: "Winning", className: "bg-green-50 text-green-700" },
  outbid: { label: "Outbid", className: "bg-red-50 text-red-700" },
  won: { label: "Won", className: "bg-amber-50 text-amber-700" },
  lost: { label: "Lost", className: "bg-stone-100 text-stone-600" },
};

export default function MyBids() {
  useDocumentTitle("My bids");
  const socket = useSocket();
  const [tab, setTab] = useState("active");
  const { data, loading, error, reload } = useApi(
    () => getMyBids({ limit: 50 }),
    "my-bids",
  );

  // Refresh when someone outbids us or an auction we're in ends
  useEffect(() => {
    if (!socket) return;
    socket.on("notify:outbid", reload);
    socket.on("notify:won", reload);
    return () => {
      socket.off("notify:outbid", reload);
      socket.off("notify:won", reload);
    };
  }, [socket, reload]);

  const rows = data?.items || [];
  const isActive = (row) => row.auction.status !== "ended";
  const inTab = (row, t) => (t === "active" ? isActive(row) : !isActive(row));
  const shown = rows.filter((row) => inTab(row, tab));

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-display text-[28px] font-semibold tracking-tight">
          My bids
        </h1>
        <p className="text-sm text-stone-600">Every auction you've bid on.</p>
      </div>

      <div
        role="group"
        aria-label="Filter bids"
        className="flex gap-1 border-b border-stone-200"
      >
        {TABS.map((t) => (
          <button
            key={t.value}
            type="button"
            aria-pressed={tab === t.value}
            onClick={() => setTab(t.value)}
            className={`min-h-10 border-b-2 px-3 text-[13px] ${
              tab === t.value
                ? "border-stone-900 font-semibold text-stone-900"
                : "border-transparent font-medium text-stone-600 hover:text-stone-900"
            }`}
          >
            {t.label}{" "}
            <span className="text-stone-400">
              {rows.filter((row) => inTab(row, t.value)).length}
            </span>
          </button>
        ))}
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
        <div className="flex flex-col gap-3">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-20 animate-pulse rounded-2xl bg-stone-200"
            />
          ))}
        </div>
      ) : shown.length === 0 ? (
        <EmptyState
          icon={Gavel}
          title={
            tab === "active" ? "No active bids" : "No finished auctions yet"
          }
          message={
            tab === "active"
              ? "Find something you like and place a bid."
              : undefined
          }
          action={
            tab === "active" && (
              <Link
                to="/"
                className="mt-1 text-sm font-semibold text-brand hover:underline"
              >
                Browse live auctions
              </Link>
            )
          }
        />
      ) : (
        <ul className="flex flex-col gap-3">
          {shown.map((row) => {
            const { auction } = row;
            const state = STATE[row.myStatus] || STATE.lost;
            return (
              <li
                key={auction._id}
                className="flex flex-wrap items-center gap-4 rounded-2xl border border-stone-200 bg-white p-3"
              >
                <div className="h-16 w-20 shrink-0 overflow-hidden rounded-lg bg-stone-100">
                  {auction.image ? (
                    <img
                      src={auction.image}
                      alt=""
                      className="h-full w-full object-cover"
                      loading="lazy"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-stone-400">
                      <ImageOff size={18} />
                    </div>
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <Link
                      to={`/auctions/${auction._id}`}
                      className="truncate text-sm font-semibold hover:underline"
                    >
                      {auction.title}
                    </Link>
                    <span
                      className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-semibold ${state.className}`}
                    >
                      {state.label}
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs text-stone-500">
                    {isActive(row) ? "Ends" : "Ended"}{" "}
                    {formatDateTime(auction.endTime)} · {row.myBidCount}{" "}
                    {row.myBidCount === 1 ? "bid" : "bids"} by you
                  </p>
                </div>

                <div className="text-right">
                  <p className="text-xs text-stone-500">Your bid</p>
                  <p className="text-sm font-semibold tabular-nums">
                    {formatPrice(row.myHighestBid)}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-stone-500">
                    {isActive(row) ? "Current" : "Final"}
                  </p>
                  <p className="text-sm font-semibold tabular-nums">
                    {formatPrice(auction.currentPrice)}
                  </p>
                </div>

                {row.myStatus === "outbid" && (
                  <Link
                    to={`/auctions/${auction._id}`}
                    className="flex h-9 items-center rounded-lg bg-brand px-3 text-[13px] font-semibold text-white hover:bg-brand-dark"
                  >
                    Bid again
                  </Link>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
