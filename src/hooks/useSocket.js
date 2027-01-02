import { useContext } from "react";
import { SocketContext } from "../context/socket-context.js";

export default function useSocket() {
  return useContext(SocketContext);
}
