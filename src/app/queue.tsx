import { Cover } from "@/components/cover";
import { usePlayer } from "@/hooks/use-player";
import { colors, space } from "@/lib/theme";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const QueueScreen = () => {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { queue, queueIndex, playing, playAt, removeAt, moveTo } = usePlayer();

  return (
    <View style={styles.root}>
      <View style={[styles.header, { paddingTop: insets.top + space(2) }]}>
        <Pressable onPress={() => router.back()} hitSlop={12}>
          <Ionicons name="chevron-down" size={26} color={colors.text} />
        </Pressable>
        <Text style={styles.headerTitle}>قائمة التشغيل</Text>
        <Text style={styles.count}>{queue.length}</Text>
      </View>

      {queue.length === 0 ? (
        <View style={styles.empty}>
          <Ionicons name="list-outline" size={40} color={colors.muted} />
          <Text style={styles.emptyText}>مفيش حاجة في القائمة</Text>
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={{ paddingBottom: insets.bottom + space(10) }}
        >
          {queue.map((t, i) => {
            const active = i === queueIndex;
            return (
              <View
                key={t.id + "-" + i}
                style={[styles.row, active && styles.rowActive]}
              >
                <Pressable style={styles.rowMain} onPress={() => playAt(i)}>
                  <Cover track={t} size={46} />
                  <View style={styles.rowText}>
                    <Text
                      numberOfLines={1}
                      style={[
                        styles.rowTitle,
                        active && { color: colors.accent },
                      ]}
                    >
                      {t.title}
                    </Text>
                    <Text numberOfLines={1} style={styles.rowArtist}>
                      {active && playing ? "بيتم التشغيل الآن" : t.artist}
                    </Text>
                  </View>
                </Pressable>

                <View style={styles.rowActions}>
                  <Pressable
                    hitSlop={6}
                    onPress={() => moveTo(i, i - 1)}
                    disabled={i === 0}
                  >
                    <Ionicons
                      name="chevron-up"
                      size={17}
                      color={i === 0 ? "#2A2A33" : colors.muted}
                    />
                  </Pressable>
                  <Pressable
                    hitSlop={6}
                    onPress={() => moveTo(i, i + 1)}
                    disabled={i === queue.length - 1}
                  >
                    <Ionicons
                      name="chevron-down"
                      size={17}
                      color={i === queue.length - 1 ? "#2A2A33" : colors.muted}
                    />
                  </Pressable>
                  <Pressable hitSlop={6} onPress={() => removeAt(i)}>
                    <Ionicons name="close" size={17} color={colors.muted} />
                  </Pressable>
                </View>
              </View>
            );
          })}
        </ScrollView>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: space(5),
    paddingBottom: space(4),
  },
  headerTitle: { color: colors.text, fontSize: 15, fontWeight: "700" },
  count: {
    color: colors.muted,
    fontSize: 13,
    minWidth: 24,
    textAlign: "right",
  },
  empty: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: space(3),
  },
  emptyText: { color: colors.muted, fontSize: 14 },
  row: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: space(5),
    paddingVertical: space(2),
    marginHorizontal: space(3),
    borderRadius: 16,
  },
  rowActive: { backgroundColor: "rgba(255,255,255,0.06)" },
  rowMain: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: space(3),
  },
  rowText: { flex: 1 },
  rowTitle: { color: colors.text, fontSize: 14, fontWeight: "600" },
  rowArtist: { color: colors.muted, fontSize: 12, marginTop: 2 },
  rowActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: space(2),
    marginLeft: space(2),
  },
});

export default QueueScreen;
