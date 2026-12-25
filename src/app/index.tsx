import { BootScreen } from "@/components/boot-screen";
import { Cover } from "@/components/cover";
import { TrackMenu } from "@/components/track-menu";
import { usePlayer } from "@/hooks/use-player";
import { Ionicons } from "@expo/vector-icons";
import { FlashList } from "@shopify/flash-list";
import { useEffect, useMemo, useState } from "react";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { colors, radius, space } from "../lib/theme";
import { loadTracks, Track } from "../lib/tracks";

type Tab = "songs" | "artists";

const Library = () => {
  const [tracks, setTracks] = useState<Track[]>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");
  const [tab, setTab] = useState<Tab>("songs");
  const [artist, setArtist] = useState<string | null>(null);
  const [menu, setMenu] = useState<Track | null>(null);
  const [sort, setSort] = useState<"title" | "artist" | "duration">("title");
  const [desc, setDesc] = useState(false);
  const { playFrom, current } = usePlayer();

  useEffect(() => {
    const started = Date.now();
    loadTracks().then((t) => {
      const wait = Math.max(0, 900 - (Date.now() - started));
      setTimeout(() => {
        setTracks(t);
        setLoading(false);
      }, wait);
    });
  }, []);

  const list = useMemo(() => {
    const term = q.trim().toLowerCase();
    const filtered = tracks.filter((t) => {
      if (artist && t.artist !== artist) return false;
      if (!term) return true;
      return (
        t.title.toLowerCase().includes(term) ||
        t.artist.toLowerCase().includes(term)
      );
    });
    const dir = desc ? -1 : 1;
    return [...filtered].sort((a, b) => {
      if (sort === "duration") return (a.duration - b.duration) * dir;
      if (sort === "artist") return a.artist.localeCompare(b.artist) * dir;
      return a.title.localeCompare(b.title) * dir;
    });
  }, [q, tracks, artist, sort, desc]);

  const artists = useMemo(() => {
    const map = new Map<
      string,
      { name: string; count: number; cover: Track }
    >();
    tracks.forEach((t) => {
      const found = map.get(t.artist);
      if (found) found.count += 1;
      else map.set(t.artist, { name: t.artist, count: 1, cover: t });
    });
    return Array.from(map.values()).sort((a, b) =>
      a.name.localeCompare(b.name),
    );
  }, [tracks]);

  if (loading) {
    return <BootScreen />;
  }

  return (
    <SafeAreaView style={styles.root} edges={["top"]}>
      <Text style={styles.title}>Pulse Music</Text>
      <Text style={styles.count}>
        {tracks.length} أغنية · {artists.length} فنان
      </Text>
      <View style={styles.search}>
        <Ionicons name="search" size={18} color={colors.muted} />
        <TextInput
          value={q}
          onChangeText={setQ}
          placeholder="دوّر على أغنية أو فنان"
          placeholderTextColor={colors.muted}
          style={styles.input}
        />
        {q.length > 0 && (
          <Pressable onPress={() => setQ("")} hitSlop={10}>
            <Ionicons name="close-circle" size={18} color={colors.muted} />
          </Pressable>
        )}
      </View>
      <View
        style={{
          flexDirection: "row",
          backgroundColor: "rgba(255,255,255,0.05)",
          borderRadius: 999,
          padding: 4,
          marginHorizontal: 20,
          marginTop: 4,
        }}
      >
        {(["songs", "artists"] as const).map((k) => {
          const on = tab === k;
          return (
            <Pressable
              key={k}
              onPress={() => setTab(k)}
              style={{
                flex: 1,
                alignItems: "center",
                paddingVertical: 9,
                borderRadius: 999,
                backgroundColor: on ? colors.accent : "transparent",
              }}
            >
              <Text
                style={{
                  color: on ? "#fff" : colors.muted,
                  fontSize: 13,
                  fontWeight: on ? "700" : "600",
                }}
              >
                {k === "songs" ? "أغاني" : "فنانين"}
              </Text>
            </Pressable>
          );
        })}
      </View>
      {tab === "songs" && (
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: 8,
            paddingHorizontal: 20,
            marginTop: 12,
            marginBottom: 4,
          }}
        >
          <Pressable
            onPress={() => list.length && playFrom(list, 0)}
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: 6,
              paddingHorizontal: 16,
              paddingVertical: 9,
              borderRadius: 999,
              backgroundColor: colors.accent,
            }}
          >
            <Ionicons name="play" size={14} color="#fff" />
            <Text style={{ color: "#fff", fontSize: 13, fontWeight: "700" }}>
              شغّل الكل
            </Text>
          </Pressable>

          <Pressable
            onPress={() => {
              if (!list.length) return;
              const copy = [...list];
              for (let i = copy.length - 1; i > 0; i--) {
                const j = Math.floor(Math.random() * (i + 1));
                [copy[i], copy[j]] = [copy[j], copy[i]];
              }
              playFrom(copy, 0);
            }}
            style={{
              width: 38,
              height: 38,
              borderRadius: 19,
              alignItems: "center",
              justifyContent: "center",
              backgroundColor: "rgba(255,255,255,0.06)",
            }}
          >
            <Ionicons name="shuffle" size={16} color={colors.text} />
          </Pressable>

          <View style={{ flex: 1 }} />

          <Pressable
            onPress={() => {
              const order: ["title" | "artist" | "duration", boolean][] = [
                ["title", false],
                ["title", true],
                ["artist", false],
                ["artist", true],
                ["duration", false],
                ["duration", true],
              ];
              const i = order.findIndex(([k, d]) => k === sort && d === desc);
              const nextOne = order[(i + 1) % order.length];
              setSort(nextOne[0]);
              setDesc(nextOne[1]);
            }}
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: 4,
              paddingHorizontal: 14,
              paddingVertical: 9,
              borderRadius: 999,
              backgroundColor: "rgba(255,255,255,0.06)",
            }}
          >
            <Text
              style={{ color: colors.muted, fontSize: 12, fontWeight: "600" }}
            >
              {sort === "title"
                ? "الاسم"
                : sort === "artist"
                  ? "الفنان"
                  : "المدة"}
              {desc ? " ↓" : " ↑"}
            </Text>
          </Pressable>
        </View>
      )}
      {artist && (
        <Pressable onPress={() => setArtist(null)} style={styles.chip}>
          <Text style={styles.chipText}>{artist}</Text>
          <Ionicons name="close" size={14} color={colors.accent} />
        </Pressable>
      )}
      {tab === "songs" ? (
        list.length === 0 ? (
          <View style={styles.empty}>
            <Ionicons
              name="musical-notes-outline"
              size={34}
              color={colors.muted}
            />
            <Text style={styles.emptyText}>مفيش نتائج</Text>
          </View>
        ) : (
          <FlashList
            data={list}
            keyExtractor={(item) => item.id}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={{ paddingBottom: 140 }}
            renderItem={({ item, index }) => {
              const active = current?.id === item.id;
              return (
                <Pressable
                  onPress={() => playFrom(list, index)}
                  onLongPress={() => setMenu(item)}
                  style={[styles.row, active && styles.rowActive]}
                >
                  <View style={{ marginRight: space(3) }}>
                    <Cover track={item} size={44} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text
                      numberOfLines={1}
                      style={[styles.song, active && { color: colors.accent }]}
                    >
                      {item.title}
                    </Text>
                    <Text numberOfLines={1} style={styles.artistName}>
                      {item.artist}
                    </Text>
                  </View>
                  <Text style={styles.dur}>
                    {Math.floor(item.duration / 60)}:
                    {String(Math.floor(item.duration % 60)).padStart(2, "0")}
                  </Text>
                </Pressable>
              );
            }}
          />
        )
      ) : (
        <FlashList
          data={artists}
          keyExtractor={(item) => item.name}
          contentContainerStyle={{ paddingBottom: 140 }}
          renderItem={({ item }) => (
            <Pressable
              onPress={() => {
                setArtist(item.name);
                setTab("songs");
              }}
              style={styles.row}
            >
              <View style={{ marginRight: space(3) }}>
                <Cover track={item.cover} size={44} />
              </View>
              <View style={{ flex: 1 }}>
                <Text numberOfLines={1} style={styles.song}>
                  {item.name}
                </Text>
                <Text style={styles.artistName}>{item.count} أغنية</Text>
              </View>
              <Ionicons name="chevron-back" size={18} color={colors.muted} />
            </Pressable>
          )}
        />
      )}
      <TrackMenu
        track={menu}
        onClose={() => setMenu(null)}
        onDeleted={(id) => setTracks((prev) => prev.filter((t) => t.id !== id))}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg, paddingHorizontal: space(5) },
  center: {
    flex: 1,
    backgroundColor: colors.bg,
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    textAlign: "right",
    fontSize: 30,
    fontWeight: "700",
    color: colors.text,
    marginTop: space(3),
  },
  count: {
    fontSize: 13,
    color: colors.muted,
    marginTop: space(1),
    marginBottom: space(4),
  },
  search: {
    flexDirection: "row",
    alignItems: "center",
    gap: space(2),
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: space(3),
    paddingVertical: space(2.5),
    marginBottom: space(3),
  },
  input: { flex: 1, color: colors.text, fontSize: 14, padding: 0 },
  tabs: { flexDirection: "row", gap: space(2), marginBottom: space(3) },
  tab: {
    paddingHorizontal: space(4),
    paddingVertical: space(2),
    borderRadius: radius.full,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  tabOn: { backgroundColor: colors.accent, borderColor: colors.accent },
  tabText: { color: colors.muted, fontSize: 13, fontWeight: "600" },
  tabTextOn: { color: "#fff" },
  chip: {
    flexDirection: "row",
    alignItems: "center",
    gap: space(2),
    alignSelf: "flex-start",
    marginBottom: space(3),
    paddingHorizontal: space(3),
    paddingVertical: space(1.5),
    borderRadius: radius.full,
    backgroundColor: colors.accentSoft,
  },
  chipText: { color: colors.accent, fontSize: 12, fontWeight: "600" },
  empty: { alignItems: "center", marginTop: space(16) },
  emptyText: { color: colors.muted, fontSize: 13, marginTop: space(2) },
  row: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: space(3),
    paddingHorizontal: space(3),
    borderRadius: radius.md,
    marginBottom: space(2),
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  rowActive: { borderColor: colors.accent, backgroundColor: colors.accentSoft },
  song: { color: colors.text, fontSize: 15, fontWeight: "600" },
  artistName: { color: colors.muted, fontSize: 12, marginTop: 2 },
  dur: { color: colors.muted, fontSize: 12, marginLeft: space(2) },
});

export default Library;
