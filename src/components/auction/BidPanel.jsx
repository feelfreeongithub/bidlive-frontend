import { Trophy, Crown } from "lucide-react";
import useNow from "../../hooks/useNow";
import useAuth from "../../hooks/useAuth";
import Countdown from "./Countdown";
import { formatDateTime, formatPrice } from "../../utils/format";

// Right-side panel: price, countdown and status. The bid form goes in `children` (5c).
export default function BidPanel({ auction, children }) {
  const now = useNow();
  const { user } = useAuth();

  const { status, currentPrice, bidCount, highestBidder, winner } = auction;
  const msToEnd = new Date(auction.endTime).getTime() - now;
  const msToStart = new Date(auction.startTime).getTime() - now;
  const hasBids = bidCount > 0;
  const isLeading = Boolean(
    user && highestBidder && highestBidder._id === user._id,
  );

  return (
    <aside className="flex flex-col gap-5 rounded-2xl border border-stone-200 bg-white p-5 lg:sticky lg:top-6">
      {/* Price */}
      <div>
        <p className="text-xs font-medium text-stone-500">
          {status === "ended"
            ? "Final price"
            : hasBids
              ? "Current bid"
              : "Starting bid"}
        </p>
        <p className="font-display text-3xl font-semibold tracking-tight">
          {formatPrice(currentPrice)}
        </p>
        <p className="mt-1 text-sm text-stone-500">
          {bidCount} {bidCount === 1 ? "bid" : "bids"}
          {highestBidder && status !== "ended" && (
            <> · leading: {highestBidder.name}</>
          )}
        </p>
      </div>

      {/* Live */}
      {status === "live" && (
        <div className="flex flex-col gap-2">
          {msToEnd > 0 ? (
            <>
              <p className="text-xs font-medium text-stone-500">Ends in</p>
              <Countdown ms={msToEnd} />
              <p className="text-xs text-stone-500">
                {formatDateTime(auction.endTime)}
              </p>
            </>
          ) : (
            <p className="rounded-xl bg-stone-100 p-3 text-sm font-medium text-stone-700">
              Time's up. Finalizing the result…
            </p>
          )}
        </div>
      )}

      {/* Upcoming */}
      {status === "approved" && (
        <div className="flex flex-col gap-2">
          <p className="text-xs font-medium text-stone-500">
            {msToStart > 0 ? "Starts in" : "Starting…"}
          </p>
          {msToStart > 0 && <Countdown ms={msToStart} />}
          <p className="text-xs text-stone-500">
            {formatDateTime(auction.startTime)}
          </p>
        </div>
      )}

      {/* Ended */}
      {status === "ended" && (
        <div className="flex items-center gap-3 rounded-xl bg-stone-100 p-3">
          <Trophy size={20} className="shrink-0 text-amber-600" />
          <p className="text-sm text-stone-700">
            {winner ? (
              <>
                Won by <span className="font-semibold">{winner.name}</span>
              </>
            ) : (
              "Ended with no bids"
            )}
          </p>
        </div>
      )}

      {/* Pending / rejected (only the seller or admin can see these) */}
      {(status === "pending" || status === "rejected") && (
        <p className="rounded-xl bg-amber-50 p-3 text-sm text-amber-800">
          {status === "pending"
            ? "This auction is waiting for admin approval."
            : "This auction was rejected by an admin."}
        </p>
      )}

      {/* You are winning */}
      {isLeading && status === "live" && msToEnd > 0 && (
        <p className="flex items-center gap-2 rounded-xl bg-green-50 p-3 text-sm font-medium text-green-800">
          <Crown size={16} /> You're the highest bidder
        </p>
      )}

      {children}
    </aside>
  );
}
