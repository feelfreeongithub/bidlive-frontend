import { Link } from "react-router-dom";
import useDocumentTitle from "../hooks/useDocumentTitle";

export default function NotFound() {
  useDocumentTitle("Page not found");
  return (
    <div className="flex flex-col items-start gap-3">
      <p className="text-sm font-semibold text-brand">404</p>
      <h1 className="font-display text-3xl font-semibold tracking-tight">
        Page not found
      </h1>
      <p className="text-sm text-stone-600">
        The page you're looking for doesn't exist or was moved.
      </p>
      <Link
        to="/"
        className="mt-2 rounded-lg bg-stone-900 px-4 py-2.5 text-sm font-semibold text-white"
      >
        Back to live auctions
      </Link>
    </div>
  );
}
