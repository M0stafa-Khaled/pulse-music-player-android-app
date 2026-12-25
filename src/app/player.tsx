import { Cover, coverColors } from "@/components/cover";
import { SeekBar } from "@/components/seek-bar";
import { usePlayer } from "@/hooks/use-player";
import { Ionicons } from "@expo/vector-icons";
import TrackPlayer from "@rntp/player";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { useEffect, useRef, useState } from "react";
import {
  Animated,
  PanResponder,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors, space } from "../lib/theme";

const fmt = (s: number) =>
  `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
const SLEEP_STEPS = [0, 15, 30, 60];

const PlayerScreen = () => {
  const {
    current,
    playing,
    position,
    duration,
    toggle,
    seek,
    next,
    prev,
    shuffle,
    repeat,
    toggleShuffle,
    cycleRepeat,
  } = usePlayer();
  const insets = useSafeAreaInsets();
  const [sleepMin, setSleepMin] = useState(0);
  const [speed, setSpeed] = useState(1);
  const cycleSpeed = () => {
    const steps = [1, 1.25, 1.5, 0.75];
    const v = steps[(steps.indexOf(speed) + 1) % steps.length];
    setSpeed(v);
    try {
      TrackPlayer.setPlaybackSpeed(v);
    } catch {}
  };

  const scale = useRef(new Animated.Value(1)).current;
  const fade = useRef(new Animated.Value(0)).current;
  const playingRef = useRef(playing);
  playingRef.current = playing;

  useEffect(() => {
    Animated.timing(fade, {
      toValue: 1,
      duration: 420,
      useNativeDriver: true,
    }).start();
  }, [fade]);

  useEffect(() => {
    Animated.spring(scale, {
      toValue: playing ? 1.06 : 1,
      friction: 6,
      useNativeDriver: true,
    }).start();
  }, [playing, scale]);

  useEffect(() => {
    if (sleepMin <= 0) return;
    const id = setTimeout(() => {
      if (playingRef.current) toggle();
      setSleepMin(0);
    }, sleepMin * 60000);
    return () => clearTimeout(id);
  }, [sleepMin, toggle]);

  const cycleSleep = () => {
    const i = SLEEP_STEPS.indexOf(sleepMin);
    setSleepMin(SLEEP_STEPS[(i + 1) % SLEEP_STEPS.length]);
  };

  const palette = current
    ? coverColors(current.id)
    : (["#7C5CFF", "#FF5C8A"] as const);

  const swipeX = useRef(new Animated.Value(0)).current;

  const swipe = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, g) =>
        Math.abs(g.dx) > 16 && Math.abs(g.dx) > Math.abs(g.dy),
      onPanResponderMove: (_, g) => {
        swipeX.setValue(g.dx);
      },
      onPanResponderRelease: (_, g) => {
        if (g.dx < -90) next();
        else if (g.dx > 90) prev();
        Animated.spring(swipeX, {
          toValue: 0,
          friction: 7,
          useNativeDriver: true,
        }).start();
      },
    }),
  ).current;

  const dragY = useRef(new Animated.Value(0)).current;

  const pan = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, g) =>
        Math.abs(g.dy) > 14 && Math.abs(g.dy) > Math.abs(g.dx),
      onPanResponderMove: (_, g) => {
        if (g.dy > 0) dragY.setValue(g.dy);
      },
      onPanResponderRelease: (_, g) => {
        if (g.dy > 130) {
          Animated.timing(dragY, {
            toValue: 700,
            duration: 180,
            useNativeDriver: true,
          }).start(() => {
            dragY.setValue(0);
            router.back();
          });
          return;
        }
        Animated.spring(dragY, {
          toValue: 0,
          friction: 7,
          useNativeDriver: true,
        }).start();
      },
    }),
  ).current;

  return (
    <View style={styles.root}>
      <LinearGradient
        colors={[palette[0], "#0C0A14", "#08080B"] as [string, string, string]}
        style={StyleSheet.absoluteFill}
      />
      <View style={[styles.glow, { backgroundColor: palette[1] }]} />

      <Animated.View
        style={{ flex: 1, opacity: fade, transform: [{ translateY: dragY }] }}
        {...pan.panHandlers}
      >
        <View style={[styles.top, { paddingTop: insets.top + space(2) }]}>
          <Pressable onPress={() => router.back()} hitSlop={12}>
            <Ionicons name="chevron-down" size={26} color={colors.text} />
          </Pressable>
          <Pressable
            onPress={() => router.push("/queue")}
            hitSlop={10}
            style={{ flexDirection: "row", alignItems: "center", gap: 4 }}
          >
            <Text style={styles.topLabel}>التالي</Text>
            <Ionicons name="list" size={16} color={colors.muted} />
          </Pressable>
          <Pressable onPress={cycleSleep} hitSlop={12} style={styles.timer}>
            <Ionicons
              name="moon-outline"
              size={20}
              color={sleepMin ? colors.accent : colors.muted}
            />
            {sleepMin > 0 && <Text style={styles.timerText}>{sleepMin}د</Text>}
          </Pressable>
        </View>
        <View style={styles.artWrap} {...swipe.panHandlers}>
          <Animated.View
            style={{ transform: [{ translateX: swipeX }, { scale }] }}
          >
            {current ? <Cover track={current} size={300} /> : null}
          </Animated.View>
        </View>
        <View style={styles.meta}>
          <Text numberOfLines={1} style={styles.title}>
            {current?.title ?? "مفيش أغنية"}
          </Text>
          <Text numberOfLines={1} style={styles.artist}>
            {current?.artist ?? ""}
          </Text>
        </View>
        <View style={styles.bar}>
          <SeekBar position={position} duration={duration} onSeek={seek} />
        </View>
        <View style={styles.times}>
          <Text style={styles.time}>{fmt(position)}</Text>
          <Pressable onPress={cycleSpeed} hitSlop={10}>
            <Text style={styles.time}>{speed}×</Text>
          </Pressable>
          <Text style={styles.time}>{fmt(duration)}</Text>
        </View>
        <View
          style={[styles.controls, { paddingBottom: insets.bottom + space(6) }]}
        >
          <Pressable hitSlop={12} onPress={toggleShuffle}>
            <Ionicons
              name="shuffle"
              size={22}
              color={shuffle ? colors.accent : colors.muted}
            />
          </Pressable>
          <Pressable hitSlop={12} onPress={prev}>
            <Ionicons name="play-back" size={30} color={colors.text} />
          </Pressable>
          <Pressable onPress={toggle} style={styles.playBtn}>
            <Ionicons
              name={playing ? "pause" : "play"}
              size={36}
              color="#fff"
            />
          </Pressable>
          <Pressable hitSlop={12} onPress={next}>
            <Ionicons name="play-forward" size={30} color={colors.text} />
          </Pressable>
          <Pressable
            hitSlop={12}
            onPress={cycleRepeat}
            style={styles.repeatBtn}
          >
            <Ionicons
              name="repeat"
              size={22}
              color={repeat === "off" ? colors.muted : colors.accent}
            />
            {repeat === "one" && <Text style={styles.one}>1</Text>}
          </Pressable>
        </View>
      </Animated.View>
    </View>
  );
};
const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg, paddingHorizontal: space(6) },
  glow: {
    position: "absolute",
    top: -60,
    alignSelf: "center",
    width: 420,
    height: 420,
    borderRadius: 210,
    opacity: 0.22,
  },
  top: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  topLabel: { color: colors.muted, fontSize: 12 },
  timer: { flexDirection: "row", alignItems: "center", gap: 4 },
  timerText: { color: colors.accent, fontSize: 12, fontWeight: "700" },
  artWrap: { marginTop: space(8), alignItems: "center" },
  meta: { marginTop: space(8) },
  title: { color: colors.text, fontSize: 22, fontWeight: "700" },
  artist: { color: colors.muted, fontSize: 14, marginTop: space(1) },
  bar: { marginTop: space(4) },
  times: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: space(1),
  },
  time: { color: colors.muted, fontSize: 11 },
  controls: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: space(6),
  },
  playBtn: {
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: colors.accent,
    alignItems: "center",
    justifyContent: "center",
  },
  repeatBtn: { alignItems: "center", justifyContent: "center" },
  one: {
    position: "absolute",
    color: colors.accent,
    fontSize: 9,
    fontWeight: "800",
    marginTop: 1,
  },
});
export default PlayerScreen;
