import { useEffect } from "react";
import { getAuctions } from "../api/auctions";

export default function Home() {
  useEffect(() => {
    getAuctions()
      .then((data) => console.log("Auctions from API:", data))
      .catch((err) => console.error("API error:", err.message));
  }, []);

  return (
    <h1 className="font-display text-3xl font-semibold tracking-tight">
      Live auctions
    </h1>
  );
}
