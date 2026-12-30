import { History } from "lucide-react";
import useApi from "../../hooks/useApi";
import useAuth from "../../hooks/useAuth";
import { getBids } from "../../api/auctions";
import { formatDateTime, formatPrice, getInitials } from "../../utils/format";

export default function BidHistory({ auctionId, bidCount }) {
  const { user } = useAuth();
  const userId = user?._id || user?.id;

  // bidCount is part of the key, so the list reloads whenever a new bid comes in
  const { data, loading, error, reload } = useApi(
    () => getBids(auctionId),
    `${auctionId}:${bidCount}`,
  );
  const bids = data?.bids || [];

  return (
    <section className="rounded-2xl border border-stone-200 bg-white">
      <div className="flex items-center justify-between border-b border-stone-100 px-5 py-3.5">
        <h2 className="flex items-center gap-2 text-sm font-semibold">
          <History size={16} className="text-stone-500" /> Bid history
        </h2>
        <span className="text-xs text-stone-500">
          {bidCount} {bidCount === 1 ? "bid" : "bids"}
        </span>
      </div>

      {error ? (
        <p role="alert" className="px-5 py-4 text-sm text-red-700">
          {error}{" "}
          <button
            type="button"
            onClick={reload}
            className="font-semibold underline"
          >
            Try again
          </button>
        </p>
      ) : loading && !data ? (
        <div className="flex flex-col gap-3 px-5 py-4">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-9 animate-pulse rounded-lg bg-stone-100"
            />
          ))}
        </div>
      ) : bids.length === 0 ? (
        <p className="px-5 py-6 text-center text-sm text-stone-500">
          No bids yet. Be the first to bid!
        </p>
      ) : (
        <ol className="max-h-80 divide-y divide-stone-100 overflow-y-auto">
          {bids.map((bid, i) => {
            const isMine = userId && String(bid.bidder?._id) === String(userId);
            const isTop = i === 0;

            return (
              <li
                key={bid._id}
                className={`flex items-center gap-3 px-5 py-3 ${isMine ? "bg-brand-soft" : ""}`}
              >
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-stone-100 text-xs font-semibold text-stone-600">
                  {getInitials(bid.bidder?.name || "?")}
                </div>

                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">
                    {bid.bidder?.name || "Deleted user"}
                    {isMine && (
                      <span className="ml-1.5 text-xs font-semibold text-brand">
                        (You)
                      </span>
                    )}
                  </p>
                  <p className="text-xs text-stone-500">
                    {formatDateTime(bid.createdAt)}
                  </p>
                </div>

                <div className="flex flex-col items-end gap-0.5">
                  <span
                    className={`text-sm font-semibold tabular-nums ${isTop ? "text-stone-900" : "text-stone-500"}`}
                  >
                    {formatPrice(bid.amount)}
                  </span>
                  {isTop && (
                    <span className="rounded-full bg-green-50 px-2 py-0.5 text-[11px] font-semibold text-green-700">
                      Highest
                    </span>
                  )}
                </div>
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
}
