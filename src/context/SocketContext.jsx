import { useEffect, useMemo } from "react";
import { io } from "socket.io-client";
import { SOCKET_URL } from "../config";
import { TOKEN_KEY } from "../api/client";
import useAuth from "../hooks/useAuth";
import { SocketContext } from "./socket-context.js";

// One socket for the whole app. A new one is made when the user logs in or out,
// so the server always knows who is connected.
export function SocketProvider({ children }) {
  const { user, loading } = useAuth();
  const userId = user?._id || user?.id;

  const socket = useMemo(() => {
    if (loading) return null;
    return io(SOCKET_URL, {
      autoConnect: false,
      auth: { token: localStorage.getItem(TOKEN_KEY) || undefined },
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId, loading]);

  useEffect(() => {
    if (!socket) return;
    socket.connect();
    return () => socket.disconnect();
  }, [socket]);

  return (
    <SocketContext.Provider value={socket}>{children}</SocketContext.Provider>
  );
}
