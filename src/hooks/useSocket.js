import { useContext } from "react";
import { SocketContext } from "../context/socket-context";

export default function useSocket() {
  return useContext(SocketContext);
}
