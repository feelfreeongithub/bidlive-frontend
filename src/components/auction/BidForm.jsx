import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Gavel } from "lucide-react";
import useAuth from "../../hooks/useAuth";
import { placeBid } from "../../api/auctions";
import { formatPrice } from "../../utils/format";

export default function BidForm({ auction, isLeading, onBidPlaced }) {
  const { user } = useAuth();
  const location = useLocation();
  const [amount, setAmount] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Same rule as the backend: first bid ≥ starting price, then ≥ current + increment
  const minBid =
    auction.bidCount > 0
      ? auction.currentPrice + auction.minIncrement
      : auction.startingPrice;

  // 1. Guests: send them to login and bring them back here afterwards
  if (!user) {
    return (
      <Link
        to="/login"
        state={{ from: location }}
        className="flex h-11 items-center justify-center rounded-[10px] bg-brand text-sm font-semibold text-white hover:bg-brand-dark"
      >
        Log in to place a bid
      </Link>
    );
  }

  // 2. Sellers and admins can't bid
  if (user.role !== "bidder") {
    return (
      <p className="rounded-xl bg-stone-100 p-3 text-sm text-stone-600">
        Only bidder accounts can place bids.
      </p>
    );
  }

  // 3. Already winning: nothing to do until someone outbids them
  if (isLeading) {
    return (
      <p className="text-center text-xs text-stone-500">
        You can bid again if someone outbids you.
      </p>
    );
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const value = Number(amount);
    if (!Number.isFinite(value) || value < minBid) {
      setError(`Enter ${formatPrice(minBid)} or more`);
      return;
    }

    setSubmitting(true);
    try {
      await placeBid(auction._id, value);
      setAmount("");
      onBidPlaced(); // reload the auction so the new price shows
    } catch (err) {
      setError(err.message); // e.g. someone else bid first
    } finally {
      setSubmitting(false);
    }
  };

  const quickBids = [
    minBid,
    minBid + auction.minIncrement,
    minBid + auction.minIncrement * 2,
  ];

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3" noValidate>
      <div className="flex gap-2">
        {quickBids.map((value) => (
          <button
            key={value}
            type="button"
            onClick={() => {
              setAmount(String(value));
              setError("");
            }}
            className="flex-1 rounded-lg border border-stone-300 py-2 text-[13px] font-medium hover:border-stone-900"
          >
            {formatPrice(value)}
          </button>
        ))}
      </div>

      <label htmlFor="bid-amount" className="sr-only">
        Your bid
      </label>
      <div className="relative">
        <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-stone-500">
          ₹
        </span>
        <input
          id="bid-amount"
          type="number"
          inputMode="numeric"
          min={minBid}
          step="1"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          placeholder={`${minBid} or more`}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? "bid-error" : undefined}
          className="h-11 w-full rounded-[10px] border border-stone-300 bg-white pl-8 pr-3.5 text-sm outline-none focus:border-transparent focus:ring-2 focus:ring-brand"
        />
      </div>

      {error && (
        <p id="bid-error" role="alert" className="text-sm text-red-700">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="flex h-11 items-center justify-center gap-2 rounded-[10px] bg-brand text-sm font-semibold text-white hover:bg-brand-dark disabled:opacity-60"
      >
        <Gavel size={16} />
        {submitting ? "Placing bid…" : "Place bid"}
      </button>

      <p className="text-center text-xs text-stone-500">
        Minimum bid {formatPrice(minBid)}
      </p>
    </form>
  );
}
