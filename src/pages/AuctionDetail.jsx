import { useParams } from "react-router-dom";

export default function AuctionDetail() {
  const { id } = useParams();
  return <h1 className="font-display text-2xl font-semibold">Auction {id}</h1>;
}
