import { useEffect, useRef, useState } from "react";
import useSocket from "./useSocket";

// Joins the auction's room and calls onUpdate when a bid comes in or the status changes.
// Returns how many people are watching.
export default function useAuctionSocket(auctionId, onUpdate) {
  const socket = useSocket();
  const [watchers, setWatchers] = useState(0);

  // Always call the latest onUpdate without re-joining the room
  const onUpdateRef = useRef(onUpdate);
  useEffect(() => {
    onUpdateRef.current = onUpdate;
  });

  useEffect(() => {
    if (!socket || !auctionId) return;

    const join = () => socket.emit("auction:join", auctionId);
    if (socket.connected) join();
    socket.on("connect", join); // join again after a reconnect

    const isThisAuction = (p) =>
      !p?.auctionId || String(p.auctionId) === String(auctionId);
    const handleUpdate = (p) => {
      if (isThisAuction(p)) onUpdateRef.current();
    };
    const handleWatchers = (p) => {
      if (isThisAuction(p))
        setWatchers(typeof p === "number" ? p : (p?.count ?? 0));
    };

    socket.on("bid:new", handleUpdate);
    socket.on("auction:started", handleUpdate);
    socket.on("auction:ended", handleUpdate);
    socket.on("auction:watchers", handleWatchers);

    return () => {
      socket.emit("auction:leave", auctionId);
      socket.off("connect", join);
      socket.off("bid:new", handleUpdate);
      socket.off("auction:started", handleUpdate);
      socket.off("auction:ended", handleUpdate);
      socket.off("auction:watchers", handleWatchers);
    };
  }, [socket, auctionId]);

  return watchers;
}
