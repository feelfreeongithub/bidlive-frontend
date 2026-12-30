import { Link } from "react-router-dom";
import { Clock, ImageOff } from "lucide-react";
import useNow from "../../hooks/useNow";
import {
  formatDateTime,
  formatPrice,
  formatTimeLeft,
} from "../../utils/format";

const FIVE_MINUTES = 5 * 60 * 1000;

const STATUS_BADGE = {
  live: {
    label: "LIVE",
    className: "bg-white text-red-700",
    dot: "bg-red-600",
  },
  approved: {
    label: "UPCOMING",
    className: "bg-white text-stone-700",
    dot: "bg-amber-500",
  },
  ended: {
    label: "ENDED",
    className: "bg-white text-stone-600",
    dot: "bg-stone-400",
  },
};

export default function AuctionCard({ auction }) {
  const now = useNow();
  const image = auction.images?.[0]?.url;
  const msLeft = new Date(auction.endTime).getTime() - now;

  const isLive = auction.status === "live";
  const isUpcoming = auction.status === "approved";
  const isUrgent = isLive && msLeft > 0 && msLeft < FIVE_MINUTES;
  const badge = STATUS_BADGE[auction.status] || STATUS_BADGE.ended;

  let timerText = "Ended";
  if (isLive)
    timerText = msLeft > 0 ? `${formatTimeLeft(msLeft)} left` : "Ending…";
  if (isUpcoming) timerText = `Starts ${formatDateTime(auction.startTime)}`;

  const hasBids = auction.bidCount > 0;
  let priceLabel = hasBids ? "Current bid" : "Starting bid";
  if (auction.status === "ended")
    priceLabel = hasBids ? "Final price" : "No bids";

  return (
    <Link
      to={`/auctions/${auction._id}`}
      className="group flex flex-col overflow-hidden rounded-[14px] border border-stone-200 bg-white transition hover:border-stone-300 hover:shadow-[0_8px_24px_rgba(28,25,23,0.08)]"
    >
      {/* Image */}
      <div className="relative h-42 bg-brand-tint">
        {image ? (
          <img
            src={image}
            alt={auction.title}
            loading="lazy"
            className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-brand-dark/60">
            <ImageOff size={36} strokeWidth={1.25} />
          </div>
        )}

        <span
          className={`absolute left-2.5 top-2.5 flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[11px] font-bold tracking-wide ${badge.className}`}
        >
          <span className={`h-1.5 w-1.5 rounded-full ${badge.dot}`} />
          {badge.label}
        </span>

        <span
          className={`absolute bottom-2.5 left-2.5 flex items-center gap-1.5 rounded-lg px-2 py-1 text-xs font-semibold tabular-nums text-white ${
            isUrgent ? "bg-red-600" : "bg-stone-900/80"
          }`}
        >
          <Clock size={12} strokeWidth={2.4} />
          {timerText}
        </span>
      </div>

      {/* Details */}
      <div className="flex flex-col gap-3 px-4 pb-4 pt-3.5">
        <div className="flex flex-col gap-1">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-stone-500">
            {auction.category}
          </span>
          <h3 className="line-clamp-1 text-[15px] font-semibold leading-snug text-stone-900">
            {auction.title}
          </h3>
        </div>

        <div className="flex items-end justify-between border-t border-stone-100 pt-3">
          <div className="flex flex-col gap-0.5">
            <span className="text-xs text-stone-500">{priceLabel}</span>
            <span className="font-display text-[19px] font-semibold tracking-tight tabular-nums">
              {formatPrice(auction.currentPrice)}
            </span>
          </div>
          <span className="text-xs text-stone-600">
            {auction.bidCount} {auction.bidCount === 1 ? "bid" : "bids"}
          </span>
        </div>
      </div>
    </Link>
  );
}
