import { usePlayer } from "@/hooks/use-player";
import { Ionicons } from "@expo/vector-icons";
import { Asset } from "expo-media-library";
import { Alert, Modal, Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors, space } from "../lib/theme";
import type { Track } from "../lib/tracks";
import { Cover } from "./cover";

type Props = {
  track: Track | null;
  onClose: () => void;
  onDeleted?: (id: string) => void;
};

export const TrackMenu = ({ track, onClose, onDeleted }: Props) => {
  const insets = useSafeAreaInsets();
  const { playNext, addLast } = usePlayer();

  const run = (fn: (t: Track) => void) => {
    if (!track) return;
    fn(track);
    onClose();
  };

  const remove = () => {
    if (!track) return;
    const target = track;
    Alert.alert("مسح الملف", `هتمسح "${target.title}" من الجهاز نهائي؟`, [
      { text: "إلغاء", style: "cancel" },
      {
        text: "امسح",
        style: "destructive",
        onPress: async () => {
          try {
            await new Asset(target.id).delete();
            onDeleted?.(target.id);
          } catch {}
          onClose();
        },
      },
    ]);
  };

  return (
    <Modal
      visible={!!track}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <Pressable style={styles.backdrop} onPress={onClose}>
        <Pressable
          style={[styles.sheet, { paddingBottom: insets.bottom + space(4) }]}
        >
          {track ? (
            <View style={styles.head}>
              <Cover track={track} size={48} />
              <View style={{ flex: 1 }}>
                <Text numberOfLines={1} style={styles.title}>
                  {track.title}
                </Text>
                <Text numberOfLines={1} style={styles.sub}>
                  {track.artist}
                </Text>
              </View>
            </View>
          ) : null}

          <Pressable style={styles.item} onPress={() => run(playNext)}>
            <Ionicons name="play-skip-forward" size={20} color={colors.text} />
            <Text style={styles.itemText}>شغّل بعد كده</Text>
          </Pressable>

          <Pressable style={styles.item} onPress={() => run(addLast)}>
            <Ionicons name="list" size={20} color={colors.text} />
            <Text style={styles.itemText}>ضيف لآخر القائمة</Text>
          </Pressable>

          <Pressable style={styles.item} onPress={remove}>
            <Ionicons name="trash-outline" size={20} color="#FF5C5C" />
            <Text style={[styles.itemText, { color: "#FF5C5C" }]}>
              امسح من الجهاز
            </Text>
          </Pressable>
        </Pressable>
      </Pressable>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.55)",
    justifyContent: "flex-end",
  },
  sheet: {
    backgroundColor: "#141419",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: space(5),
    paddingTop: space(4),
  },
  head: {
    flexDirection: "row",
    alignItems: "center",
    gap: space(3),
    marginBottom: space(3),
  },
  title: { color: colors.text, fontSize: 15, fontWeight: "700" },
  sub: { color: colors.muted, fontSize: 12, marginTop: 2 },
  item: {
    flexDirection: "row",
    alignItems: "center",
    gap: space(3),
    paddingVertical: space(3),
  },
  itemText: { color: colors.text, fontSize: 15 },
});
