import { ChevronLeft, ChevronRight } from "lucide-react";

// 1 … 4 5 6 … 10  → first, last, and pages next to the current one
const getPages = (page, totalPages) => {
  const pages = [];
  for (let p = 1; p <= totalPages; p++) {
    if (p === 1 || p === totalPages || Math.abs(p - page) <= 1) pages.push(p);
    else if (pages[pages.length - 1] !== "…") pages.push("…");
  }
  return pages;
};

export default function Pagination({ page, totalPages, onChange }) {
  if (totalPages <= 1) return null;

  const btn =
    "flex h-9 min-w-9 items-center justify-center rounded-lg px-2.5 text-[13px] font-medium";

  return (
    <nav
      aria-label="Pagination"
      className="flex items-center justify-center gap-1.5 pt-2"
    >
      <button
        type="button"
        onClick={() => onChange(page - 1)}
        disabled={page === 1}
        aria-label="Previous page"
        className={`${btn} border border-stone-300 bg-white hover:bg-stone-100 disabled:opacity-40 disabled:hover:bg-white`}
      >
        <ChevronLeft size={16} />
      </button>

      {getPages(page, totalPages).map((p, i) =>
        p === "…" ? (
          <span key={`gap-${i}`} className="px-1 text-stone-400">
            …
          </span>
        ) : (
          <button
            key={p}
            type="button"
            onClick={() => onChange(p)}
            aria-current={p === page ? "page" : undefined}
            className={`${btn} ${
              p === page
                ? "bg-stone-900 text-white"
                : "border border-stone-300 bg-white hover:bg-stone-100"
            }`}
          >
            {p}
          </button>
        ),
      )}

      <button
        type="button"
        onClick={() => onChange(page + 1)}
        disabled={page === totalPages}
        aria-label="Next page"
        className={`${btn} border border-stone-300 bg-white hover:bg-stone-100 disabled:opacity-40 disabled:hover:bg-white`}
      >
        <ChevronRight size={16} />
      </button>
    </nav>
  );
}
