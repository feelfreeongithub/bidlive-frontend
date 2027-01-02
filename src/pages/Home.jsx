import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Search, SearchX } from "lucide-react";
import AuctionCard from "../components/auction/AuctionCard";
import useApi from "../hooks/useApi";
import { getAuctions } from "../api/auctions";
import AuctionCardSkeleton from "../components/auction/AuctionCardSkeleton";
import EmptyState from "../components/ui/EmptyState";
import Pagination from "../components/ui/Pagination";
import useDocumentTitle from "../hooks/useDocumentTitle";

const CATEGORIES = [
  { value: "", label: "All" },
  { value: "electronics", label: "Electronics" },
  { value: "watches", label: "Watches" },
  { value: "art", label: "Art" },
  { value: "collectibles", label: "Collectibles" },
  { value: "fashion", label: "Fashion" },
  { value: "other", label: "Other" },
];

const SORTS = [
  { value: "ending", label: "Ending soonest" },
  { value: "most_bids", label: "Most bids" },
  { value: "price_low", label: "Price: low to high" },
  { value: "price_high", label: "Price: high to low" },
  { value: "newest", label: "Newest" },
];

const LIMIT = 12;

export default function Home() {
  useDocumentTitle();
  // Filters live in the URL: /?category=art&sort=newest&search=camera&page=2
  const [searchParams, setSearchParams] = useSearchParams();
  const category = searchParams.get("category") || "";
  const sort = searchParams.get("sort") || "ending";
  const search = searchParams.get("search") || "";
  const page = Number(searchParams.get("page")) || 1;

  const [searchInput, setSearchInput] = useState(search);

  // Live search: update the URL 400ms after the user stops typing
  useEffect(() => {
    const value = searchInput.trim();
    if (value === search) return;
    // Don't search for 1–2 letters (too short to be useful); empty is allowed to clear
    if (value.length > 0 && value.length < 3) return;

    const timer = setTimeout(() => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          if (value) next.set("search", value);
          else next.delete("search");
          next.delete("page");
          return next;
        },
        { replace: true },
      );
    }, 600);

    return () => clearTimeout(timer);
  }, [searchInput, search, setSearchParams]);

  const { data, loading, error, reload } = useApi(
    () =>
      getAuctions({
        status: "live",
        category: category || undefined,
        search: search || undefined,
        sort,
        page,
        limit: 12,
      }),
    searchParams.toString(),
  );

  // Change some filters; any change except paging goes back to page 1
  const updateParams = (changes) => {
    const next = new URLSearchParams(searchParams);
    Object.entries(changes).forEach(([key, value]) => {
      if (value) next.set(key, value);
      else next.delete(key);
    });
    if (!("page" in changes)) next.delete("page");
    setSearchParams(next);
  };

  const handleSearch = (e) => {
    e.preventDefault();
    updateParams({ search: searchInput.trim() });
  };

  const goToPage = (p) => {
    updateParams({ page: p === 1 ? "" : String(p) }); // page 1 keeps the URL clean
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const clearFilters = () => {
    setSearchInput("");
    setSearchParams({});
  };

  const hasFilters = Boolean(category || search);

  const auctions = data?.auctions || [];
  const total = data?.pagination?.total ?? 0;
  const totalPages = Math.ceil(total / LIMIT);

  return (
    <div className="flex flex-col gap-6">
      {/* Hero */}
      <div className="flex flex-wrap items-end justify-between gap-5">
        <div className="flex max-w-150 flex-col gap-2.5">
          <span className="flex items-center gap-1.5 self-start rounded-full bg-red-50 px-2.5 py-1 text-xs font-semibold text-red-700">
            <span className="h-1.5 w-1.5 rounded-full bg-red-600" />
            {total} {total === 1 ? "auction" : "auctions"} live now
          </span>
          <h1 className="font-display text-[32px] font-semibold leading-[1.15] tracking-tight">
            Bid live. Win before the clock runs out.
          </h1>
          <p className="text-[15px] leading-relaxed text-stone-600">
            Prices update in real time — no refreshing, no missed moments.
          </p>
        </div>

        <form
          onSubmit={handleSearch}
          role="search"
          className="flex flex-[0_1_380px] gap-2"
        >
          <label htmlFor="q" className="sr-only">
            Search auctions
          </label>
          <div className="relative flex-1">
            <Search
              size={16}
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400"
            />
            <input
              id="q"
              type="search"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search cameras, watches, art…"
              className="h-11 w-full rounded-[10px] border border-stone-300 bg-white pl-10 pr-3.5 text-sm outline-none focus:border-transparent focus:ring-2 focus:ring-brand"
            />
          </div>
          <button
            type="submit"
            className="h-11 rounded-[10px] bg-stone-900 px-4 text-sm font-semibold text-white hover:bg-stone-800"
          >
            Search
          </button>
        </form>
      </div>

      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-200">
        <div
          role="group"
          aria-label="Categories"
          className="flex flex-wrap gap-1"
        >
          {CATEGORIES.map((c) => {
            const active = category === c.value;
            return (
              <button
                key={c.value || "all"}
                type="button"
                aria-pressed={active}
                onClick={() => updateParams({ category: c.value })}
                className={`min-h-10 border-b-2 px-3.5 text-[13px] ${
                  active
                    ? "border-stone-900 font-semibold text-stone-900"
                    : "border-transparent font-medium text-stone-600 hover:text-stone-900"
                }`}
              >
                {c.label}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2 pb-1">
          <label htmlFor="sort" className="text-[13px] text-stone-600">
            Sort
          </label>
          <select
            id="sort"
            value={sort}
            onChange={(e) => updateParams({ sort: e.target.value })}
            className="h-10 rounded-[10px] border border-stone-300 bg-white px-2.5 text-[13px]"
          >
            {SORTS.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Results */}
      {error ? (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800"
        >
          {error}{" "}
          <button onClick={reload} className="font-semibold underline">
            Try again
          </button>
        </div>
      ) : loading && !data ? (
        <div className="grid grid-cols-[repeat(auto-fill,minmax(250px,1fr))] gap-5">
          {Array.from({ length: 8 }, (_, i) => (
            <AuctionCardSkeleton key={i} />
          ))}
        </div>
      ) : auctions.length === 0 ? (
        <EmptyState
          icon={SearchX}
          title={
            hasFilters
              ? "No auctions match your filters"
              : "Nothing is live right now"
          }
          message={
            hasFilters
              ? "Try a different word or category."
              : "New auctions go live all the time. Check back soon."
          }
          action={
            hasFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="mt-1 h-10 rounded-[10px] bg-stone-900 px-4 text-sm font-semibold text-white hover:bg-stone-800"
              >
                Clear filters
              </button>
            )
          }
        />
      ) : (
        <>
          <div
            className={`grid grid-cols-[repeat(auto-fill,minmax(250px,1fr))] gap-5 transition-opacity ${
              loading ? "opacity-60" : ""
            }`}
          >
            {auctions.map((auction) => (
              <AuctionCard key={auction._id} auction={auction} />
            ))}
          </div>
          <Pagination page={page} totalPages={totalPages} onChange={goToPage} />
        </>
      )}
    </div>
  );
}
