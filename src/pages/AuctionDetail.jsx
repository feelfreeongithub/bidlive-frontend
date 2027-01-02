import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Eye, SearchX } from "lucide-react";
import useApi from "../hooks/useApi";
import useAuctionSocket from "../hooks/useAuctionSocket";
import { getAuction } from "../api/auctions";
import ImageGallery from "../components/auction/ImageGallery";
import EmptyState from "../components/ui/EmptyState";
import BidPanel from "../components/auction/BidPanel";
import BidHistory from "../components/auction/BidHistory";
import { conditionLabel, STATUS_BADGE } from "../utils/status";
import { formatDateTime, formatPrice, getInitials } from "../utils/format";
import useDocumentTitle from "../hooks/useDocumentTitle";

// "like_new" → "Like new"
const toLabel = (value = "") => {
  const text = value.replace(/_/g, " ");
  return text.charAt(0).toUpperCase() + text.slice(1);
};

function DetailRow({ label, value }) {
  return (
    <div className="flex justify-between gap-4 py-2.5 text-sm">
      <dt className="text-stone-500">{label}</dt>
      <dd className="text-right font-medium text-stone-900">{value}</dd>
    </div>
  );
}

export default function AuctionDetail() {
  const { id } = useParams();
  const { data, loading, error, reload } = useApi(() => getAuction(id), id);
  useDocumentTitle(data?.auction?.title);
  const watchers = useAuctionSocket(id, reload);

  const navigate = useNavigate();
  const location = useLocation();
  // "default" = this is the first page in the tab (opened from a shared link)
  const canGoBack = location.key !== "default";

  const auction = data?.auction;

  if (loading && !auction) {
    return (
      <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
        <div className="aspect-4/3 animate-pulse rounded-2xl bg-stone-200" />
        <div className="h-72 animate-pulse rounded-2xl bg-stone-200" />
      </div>
    );
  }

  if (error) {
    const notFound = /not found/i.test(error);
    return (
      <EmptyState
        icon={SearchX}
        title={notFound ? "Auction not found" : "Couldn't load this auction"}
        message={
          notFound ? "It may have been removed or the link is wrong." : error
        }
        action={
          notFound ? (
            <Link
              to="/"
              className="mt-1 text-sm font-semibold text-brand hover:underline"
            >
              Browse live auctions
            </Link>
          ) : (
            <button
              type="button"
              onClick={reload}
              className="mt-1 text-sm font-semibold text-brand hover:underline"
            >
              Try again
            </button>
          )
        }
      />
    );
  }

  if (!auction) return null;

  const badge = STATUS_BADGE[auction.status];

  return (
    <div className="flex flex-col gap-6">
      <button
        type="button"
        onClick={() => (canGoBack ? navigate(-1) : navigate("/"))}
        className="flex items-center gap-1.5 self-start text-[13px] font-medium text-stone-600 hover:text-stone-900"
      >
        <ArrowLeft size={15} /> {canGoBack ? "Back" : "Back to auctions"}
      </button>

      {/* Mobile order: gallery → bid panel → info. Desktop: panel on the right, spanning both rows */}
      <div className="grid gap-x-8 gap-y-7 lg:grid-cols-[1fr_360px]">
        <div className="lg:col-start-1">
          <ImageGallery images={auction.images} title={auction.title} />
        </div>

        <div className="lg:col-start-2 lg:row-span-2 lg:row-start-1">
          <BidPanel auction={auction} onBidPlaced={reload} />
        </div>

        <div className="flex flex-col gap-7 lg:col-start-1">
          <div className="flex flex-col gap-3">
            <div className="flex flex-wrap items-center gap-2">
              {badge && (
                <span
                  className={`rounded-full px-2.5 py-1 text-xs font-semibold ${badge.className}`}
                >
                  {badge.label}
                </span>
              )}
              <span className="text-xs font-medium uppercase tracking-wide text-stone-500">
                {toLabel(auction.category)}
              </span>
              {watchers > 0 && (
                <span className="flex items-center gap-1 text-xs text-stone-500">
                  <Eye size={14} /> {watchers} watching
                </span>
              )}
            </div>
            <h1 className="font-display text-[28px] font-semibold leading-tight tracking-tight">
              {auction.title}
            </h1>
            <p className="whitespace-pre-line text-[15px] leading-relaxed text-stone-600">
              {auction.description}
            </p>
          </div>

          <section className="rounded-2xl border border-stone-200 bg-white px-5 py-2">
            <h2 className="sr-only">Details</h2>
            <dl className="divide-y divide-stone-100">
              <DetailRow
                label="Condition"
                value={conditionLabel(auction.condition)}
              />
              <DetailRow
                label="Starting price"
                value={formatPrice(auction.startingPrice)}
              />
              <DetailRow
                label="Minimum increment"
                value={formatPrice(auction.minIncrement)}
              />
              <DetailRow
                label="Starts"
                value={formatDateTime(auction.startTime)}
              />
              <DetailRow label="Ends" value={formatDateTime(auction.endTime)} />
            </dl>
          </section>

          {/* Only live and ended auctions can have bids (the API returns 404 for the rest) */}
          {["live", "ended"].includes(auction.status) && (
            <BidHistory auctionId={auction._id} bidCount={auction.bidCount} />
          )}

          {auction.seller && (
            <section className="flex items-center gap-3 rounded-2xl border border-stone-200 bg-white p-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-tint text-sm font-semibold text-brand-dark">
                {getInitials(auction.seller.name)}
              </div>
              <div>
                <p className="text-sm font-semibold">{auction.seller.name}</p>
                <p className="text-xs text-stone-500">
                  Seller · member since{" "}
                  {new Date(auction.seller.createdAt).getFullYear()}
                </p>
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
