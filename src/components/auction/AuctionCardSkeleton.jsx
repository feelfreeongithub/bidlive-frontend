// Grey placeholder shaped like AuctionCard, shown while auctions load
export default function AuctionCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-2xl border border-stone-200 bg-white">
      <div className="aspect-4/3 animate-pulse bg-stone-200" />
      <div className="flex flex-col gap-2.5 p-4">
        <div className="h-3 w-20 animate-pulse rounded bg-stone-200" />
        <div className="h-4 w-3/4 animate-pulse rounded bg-stone-200" />
        <div className="mt-3 flex justify-between">
          <div className="h-6 w-24 animate-pulse rounded bg-stone-200" />
          <div className="h-4 w-12 animate-pulse rounded bg-stone-200" />
        </div>
      </div>
    </div>
  );
}
