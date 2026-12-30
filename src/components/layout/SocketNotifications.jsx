import { useEffect } from "react";
import toast from "react-hot-toast";
import useSocket from "../../hooks/useSocket";

// Personal notifications from the server (sent to the user's own room)
export default function SocketNotifications() {
  const socket = useSocket();

  useEffect(() => {
    if (!socket) return;

    const name = (p) => (p?.title ? `"${p.title}"` : "an auction");
    const onOutbid = (p) => toast.error(`You've been outbid on ${name(p)}`);
    const onWon = (p) =>
      toast.success(`🎉 You won ${name(p)}!`, { duration: 6000 });
    const onEnded = (p) => toast(`Your auction ${name(p)} has ended`);

    socket.on("notify:outbid", onOutbid);
    socket.on("notify:won", onWon);
    socket.on("notify:auction-ended", onEnded);

    return () => {
      socket.off("notify:outbid", onOutbid);
      socket.off("notify:won", onWon);
      socket.off("notify:auction-ended", onEnded);
    };
  }, [socket]);

  return null;
}
