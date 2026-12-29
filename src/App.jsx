function App() {
  return (
    <div className="mx-auto max-w-sm p-10">
      <h1 className="font-display text-3xl font-semibold tracking-tight">
        BidLive
      </h1>
      <p className="mt-1 text-sm text-stone-600">Tailwind is working.</p>

      <div className="mt-6 overflow-hidden rounded-2xl border border-stone-200 bg-white">
        <div className="relative flex h-40 items-center justify-center bg-brand-tint">
          <span className="absolute left-3 top-3 flex items-center gap-1.5 rounded-full bg-white px-2 py-0.5 text-[11px] font-bold text-red-700">
            <span className="h-1.5 w-1.5 rounded-full bg-red-600" />
            LIVE
          </span>
        </div>
        <div className="p-4">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-stone-500">
            Collectibles
          </p>
          <p className="mt-1 text-[15px] font-semibold">
            Vintage film camera, 1978
          </p>
          <div className="mt-3 flex items-end justify-between border-t border-stone-100 pt-3">
            <div>
              <p className="text-xs text-stone-500">Current bid</p>
              <p className="font-display text-xl font-semibold">₹18,500</p>
            </div>
            <span className="text-xs text-stone-600">23 bids</span>
          </div>
          <button className="mt-4 w-full rounded-lg bg-brand py-3 text-sm font-semibold text-white hover:bg-brand-dark">
            Place bid
          </button>
        </div>
      </div>
    </div>
  );
}

export default App;
