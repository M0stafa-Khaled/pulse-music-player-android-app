import { useRef, useState } from "react";
import { I18nManager, PanResponder, StyleSheet, View } from "react-native";
import { colors } from "../lib/theme";

type Props = {
  position: number;
  duration: number;
  onSeek: (seconds: number) => void;
  rtl?: boolean;
};

export const SeekBar = ({ position, duration, onSeek, rtl }: Props) => {
  const dir = rtl ?? I18nManager.isRTL;
  const [width, setWidth] = useState(0);
  const [drag, setDrag] = useState<number | null>(null);
  const widthRef = useRef(0);
  const durationRef = useRef(duration);
  const onSeekRef = useRef(onSeek);
  durationRef.current = duration;
  onSeekRef.current = onSeek;

  const ratio =
    duration > 0 ? Math.min(Math.max(position / duration, 0), 1) : 0;
  const shown = drag ?? ratio;

  const toRatio = (x: number) => {
    const w = widthRef.current;
    if (!w) return 0;
    const r = Math.min(Math.max(x / w, 0), 1);
    return dir ? 1 - r : r;
  };

  const responder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: (e) => setDrag(toRatio(e.nativeEvent.locationX)),
      onPanResponderMove: (e) => setDrag(toRatio(e.nativeEvent.locationX)),
      onPanResponderRelease: (e) => {
        const r = toRatio(e.nativeEvent.locationX);
        setDrag(null);
        if (durationRef.current > 0) onSeekRef.current(r * durationRef.current);
      },
      onPanResponderTerminate: () => setDrag(null),
    }),
  ).current;

  const filled = shown * width;
  const thumbPos = Math.max(0, Math.min(width, filled)) - 9;

  return (
    <View
      style={styles.hit}
      onLayout={(e) => {
        setWidth(e.nativeEvent.layout.width);
        widthRef.current = e.nativeEvent.layout.width;
      }}
      {...responder.panHandlers}
    >
      <View style={styles.track} />
      <View
        style={[
          styles.fill,
          { width: filled },
          dir ? { right: 0 } : { left: 0 },
        ]}
      />
      <View
        style={[styles.thumb, dir ? { right: thumbPos } : { left: thumbPos }]}
      />
    </View>
  );
};
const styles = StyleSheet.create({
  hit: { height: 36, justifyContent: "center", direction: "ltr" },
  track: {
    height: 4,
    borderRadius: 3,
    backgroundColor: "rgba(255,255,255,0.18)",
  },
  fill: {
    position: "absolute",
    height: 4,
    borderRadius: 3,
    backgroundColor: colors.text,
  },
  thumb: {
    position: "absolute",
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: "#fff",
  },
});
