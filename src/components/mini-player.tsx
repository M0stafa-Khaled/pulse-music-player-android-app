import { usePlayer } from "@/hooks/use-player";
import { Ionicons } from "@expo/vector-icons";
import { router, usePathname } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors, radius, space } from "../lib/theme";
import { Cover } from "./cover";

export const MiniPlayer = () => {
  const { current, playing, position, duration, toggle } = usePlayer();
  const insets = useSafeAreaInsets();
  const pathname = usePathname();

  if (!current || pathname === "/player") return null;

  const pct = duration > 0 ? Math.min(position / duration, 1) : 0;

  return (
    <View style={[styles.wrap, { paddingBottom: insets.bottom + space(2) }]}>
      <Pressable style={styles.card} onPress={() => router.push("/player")}>
        <View style={{ marginRight: space(3) }}>
          <Cover track={current} size={44} />
        </View>
        <View style={{ flex: 1 }}>
          <Text numberOfLines={1} style={styles.title}>
            {current.title}
          </Text>
          <Text numberOfLines={1} style={styles.artist}>
            {current.artist}
          </Text>
        </View>
        <Pressable onPress={toggle} hitSlop={12} style={styles.btn}>
          <Ionicons name={playing ? "pause" : "play"} size={20} color="#fff" />
        </Pressable>
        <View style={styles.progress}>
          <View style={{ flex: pct, backgroundColor: colors.accent }} />
          <View style={{ flex: 1 - pct }} />
        </View>
      </Pressable>
    </View>
  );
};

const styles = StyleSheet.create({
  wrap: { position: "absolute", left: space(3), right: space(3), bottom: 0 },
  card: {
    flexDirection: "row",
    alignItems: "center",
    padding: space(2.5),
    borderRadius: radius.lg,
    backgroundColor: colors.surfaceAlt,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: "hidden",
  },
  title: { color: colors.text, fontSize: 14, fontWeight: "600" },
  artist: { color: colors.muted, fontSize: 12, marginTop: 2 },
  btn: {
    width: 40,
    height: 40,
    borderRadius: radius.full,
    backgroundColor: colors.accent,
    alignItems: "center",
    justifyContent: "center",
  },
  progress: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    height: 2,
    flexDirection: "row",
  },
});
