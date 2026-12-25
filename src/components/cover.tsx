import { LinearGradient } from "expo-linear-gradient";
import { Text } from "react-native";
import { radius } from "../lib/theme";
import type { Track } from "../lib/tracks";

const PALETTES = [
  ["#7C5CFF", "#FF5C8A"],
  ["#2E6BFF", "#22D3EE"],
  ["#FF7A45", "#FF2E93"],
  ["#12B886", "#0EA5E9"],
  ["#F59E0B", "#EF4444"],
  ["#8B5CF6", "#06B6D4"],
  ["#EC4899", "#7C3AED"],
  ["#10B981", "#84CC16"],
] as const;

export function coverColors(key: string) {
  let h = 0;
  for (let i = 0; i < key.length; i++) h = (h * 31 + key.charCodeAt(i)) >>> 0;
  return PALETTES[h % PALETTES.length];
}

export function Cover({ track, size }: { track: Track; size: number }) {
  return (
    <LinearGradient
      colors={coverColors(track.id)}
      style={{
        width: size,
        height: size,
        borderRadius: size > 100 ? radius.xl : radius.sm,
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <Text
        style={{
          fontSize: size * 0.38,
          fontWeight: "800",
          color: "rgba(255,255,255,0.92)",
        }}
      >
        {track.title.trim().charAt(0)}
      </Text>
    </LinearGradient>
  );
}
