import { useState } from "react";
import { Link } from "react-router-dom";
import { ImageOff, Package, Plus, Trash2 } from "lucide-react";
import toast from "react-hot-toast";
import useApi from "../hooks/useApi";
import { getMyAuctions } from "../api/me";
import { deleteAuction } from "../api/auctions";
import EmptyState from "../components/ui/EmptyState";
import { STATUS_BADGE } from "../utils/status";
import { formatDateTime, formatPrice } from "../utils/format";
import useDocumentTitle from "../hooks/useDocumentTitle";

const TABS = ["all", "pending", "approved", "live", "ended", "rejected"];
const DELETABLE = ["pending", "rejected"];

export default function MyAuctions() {
  useDocumentTitle("My auctions");
  const [tab, setTab] = useState("all");
  const [deletingId, setDeletingId] = useState(null);
  const { data, loading, error, reload } = useApi(
    () => getMyAuctions({ limit: 50 }),
    "my-auctions",
  );

  const auctions = data?.auctions || [];
  const counts = { ...data?.counts, all: data?.counts?.total ?? 0 };
  const shown =
    tab === "all" ? auctions : auctions.filter((a) => a.status === tab);

  const handleDelete = async (auction) => {
    if (!window.confirm(`Delete "${auction.title}"? This can't be undone.`))
      return;
    setDeletingId(auction._id);
    try {
      await deleteAuction(auction._id);
      toast.success("Auction deleted");
      reload();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-[28px] font-semibold tracking-tight">
            My auctions
          </h1>
          <p className="text-sm text-stone-600">
            Track everything you've listed.
          </p>
        </div>
        <Link
          to="/sell"
          className="flex h-10 items-center gap-1.5 rounded-[10px] bg-brand px-4 text-sm font-semibold text-white hover:bg-brand-dark"
        >
          <Plus size={16} /> New auction
        </Link>
      </div>

      {/* Status tabs */}
      <div
        role="group"
        aria-label="Filter by status"
        className="flex flex-wrap gap-1 border-b border-stone-200"
      >
        {TABS.map((t) => (
          <button
            key={t}
            type="button"
            aria-pressed={tab === t}
            onClick={() => setTab(t)}
            className={`min-h-10 border-b-2 px-3 text-[13px] capitalize ${
              tab === t
                ? "border-stone-900 font-semibold text-stone-900"
                : "border-transparent font-medium text-stone-600 hover:text-stone-900"
            }`}
          >
            {t} <span className="text-stone-400">{counts[t] || 0}</span>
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
          icon={Package}
          title={tab === "all" ? "No auctions yet" : `No ${tab} auctions`}
          message={
            tab === "all"
              ? "List your first item and start getting bids."
              : undefined
          }
        />
      ) : (
        <ul className="flex flex-col gap-3">
          {shown.map((a) => {
            const badge = STATUS_BADGE[a.status];
            return (
              <li
                key={a._id}
                className="flex flex-wrap items-center gap-4 rounded-2xl border border-stone-200 bg-white p-3"
              >
                <div className="h-16 w-20 shrink-0 overflow-hidden rounded-lg bg-stone-100">
                  {a.images?.[0] ? (
                    <img
                      src={a.images[0].url}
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
                      to={`/auctions/${a._id}`}
                      className="truncate text-sm font-semibold hover:underline"
                    >
                      {a.title}
                    </Link>
                    {badge && (
                      <span
                        className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-semibold ${badge.className}`}
                      >
                        {badge.label}
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 text-xs text-stone-500">
                    {a.status === "ended" ? "Ended" : "Ends"}{" "}
                    {formatDateTime(a.endTime)}
                  </p>
                  {a.status === "rejected" && a.rejectionReason && (
                    <p className="mt-1 text-xs text-red-700">
                      Reason: {a.rejectionReason}
                    </p>
                  )}
                </div>

                <div className="text-right">
                  <p className="text-sm font-semibold tabular-nums">
                    {formatPrice(a.currentPrice)}
                  </p>
                  <p className="text-xs text-stone-500">
                    {a.bidCount} {a.bidCount === 1 ? "bid" : "bids"}
                  </p>
                </div>

                {DELETABLE.includes(a.status) && (
                  <button
                    type="button"
                    onClick={() => handleDelete(a)}
                    disabled={deletingId === a._id}
                    aria-label={`Delete ${a.title}`}
                    className="rounded-lg p-2 text-stone-400 hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                  >
                    <Trash2 size={16} />
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
