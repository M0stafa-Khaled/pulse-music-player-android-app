import { PlayerCtx } from "@/context/player-context";
import { useContext } from "react";

export const usePlayer = () => {
  const ctx = useContext(PlayerCtx);
  if (!ctx) throw new Error("usePlayer must be used inside PlayerProvider");
  return ctx;
};
