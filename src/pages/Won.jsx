import { Link } from "react-router-dom";
import { ImageOff, Trophy } from "lucide-react";
import useApi from "../hooks/useApi";
import { getMyWins } from "../api/me";
import EmptyState from "../components/ui/EmptyState";
import { formatDateTime, formatPrice } from "../utils/format";
import useDocumentTitle from "../hooks/useDocumentTitle";

export default function Won() {
  useDocumentTitle("Won auctions");
  const { data, loading, error, reload } = useApi(
    () => getMyWins({ limit: 50 }),
    "my-wins",
  );
  const items = data?.items || [];
  const totalSpent = items.reduce(
    (sum, item) => sum + (item.finalPrice || 0),
    0,
  );

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-[28px] font-semibold tracking-tight">
            Won auctions
          </h1>
          <p className="text-sm text-stone-600">
            Items you won. Congratulations!
          </p>
        </div>
        {items.length > 0 && (
          <div className="rounded-xl border border-stone-200 bg-white px-4 py-2.5 text-right">
            <p className="text-xs text-stone-500">{items.length} won · total</p>
            <p className="font-display text-lg font-semibold">
              {formatPrice(totalSpent)}
            </p>
          </div>
        )}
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
        <div className="grid grid-cols-[repeat(auto-fill,minmax(250px,1fr))] gap-5">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-64 animate-pulse rounded-2xl bg-stone-200"
            />
          ))}
        </div>
      ) : items.length === 0 ? (
        <EmptyState
          icon={Trophy}
          title="No wins yet"
          message="Keep bidding. Your first win will show up here."
          action={
            <Link
              to="/"
              className="mt-1 text-sm font-semibold text-brand hover:underline"
            >
              Browse live auctions
            </Link>
          }
        />
      ) : (
        <div className="grid grid-cols-[repeat(auto-fill,minmax(250px,1fr))] gap-5">
          {items.map(({ auction, finalPrice, seller }) => (
            <Link
              key={auction._id}
              to={`/auctions/${auction._id}`}
              className="group overflow-hidden rounded-2xl border border-stone-200 bg-white transition hover:shadow-md"
            >
              <div className="relative aspect-4/3 bg-stone-100">
                {auction.image ? (
                  <img
                    src={auction.image}
                    alt=""
                    className="h-full w-full object-cover"
                    loading="lazy"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-stone-400">
                    <ImageOff size={24} />
                  </div>
                )}
                <span className="absolute left-3 top-3 flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700">
                  <Trophy size={12} /> Won
                </span>
              </div>
              <div className="flex flex-col gap-1 p-4">
                <p className="truncate text-sm font-semibold group-hover:underline">
                  {auction.title}
                </p>
                <p className="text-xs text-stone-500">
                  Ended {formatDateTime(auction.endTime)}
                  {seller?.name && ` · from ${seller.name}`}
                </p>
                <p className="mt-2 font-display text-xl font-semibold">
                  {formatPrice(finalPrice)}
                </p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
