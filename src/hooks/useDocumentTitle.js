import { useEffect } from "react";

// Sets the browser tab title, e.g. "My bids · BidLive"
export default function useDocumentTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} · BidLive` : "BidLive - Live Auctions";
  }, [title]);
}
