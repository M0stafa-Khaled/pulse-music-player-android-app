import type { Track } from "@/lib/tracks";
import TrackPlayer, {
  PlayerCommand,
  useActiveMediaItem,
  useIsPlaying,
  useProgress,
} from "@rntp/player";
import {
  createContext,
  ReactNode,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

export type RepeatMode = "off" | "all" | "one";

type PlayerCtxValue = {
  current: Track | null;
  playing: boolean;
  position: number;
  duration: number;
  shuffle: boolean;
  repeat: RepeatMode;
  queue: Track[];
  queueIndex: number;
  playFrom: (list: Track[], index: number) => void;
  playAt: (index: number) => void;
  toggle: () => void;
  seek: (s: number) => void;
  next: () => void;
  prev: () => void;
  toggleShuffle: () => void;
  cycleRepeat: () => void;
  removeAt: (index: number) => void;
  moveTo: (from: number, to: number) => void;
  playNext: (track: Track) => void;
  addLast: (track: Track) => void;
};

export const PlayerCtx = createContext<PlayerCtxValue | null>(null);
let playerReady = false;

const toItem = (t: Track) => ({
  mediaId: t.id,
  url: t.uri,
  title: t.title,
  artist: t.artist,
  albumTitle: "Pulse Music",
});

function shuffled(list: Track[], first: number) {
  const head = list[first];
  const rest = list.filter((_, i) => i !== first);
  for (let i = rest.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [rest[i], rest[j]] = [rest[j], rest[i]];
  }
  return [head, ...rest];
}

export const PlayerProvider = ({ children }: { children: ReactNode }) => {
  const [items, setItems] = useState<Track[]>([]);
  const [index, setIndex] = useState(-1);
  const [shuffle, setShuffle] = useState(false);
  const [repeat, setRepeat] = useState<RepeatMode>("off");

  const progress = useProgress(0.5);
  const position = progress?.position ?? 0;
  const duration = progress?.duration ?? 0;

  const playing = useIsPlaying();
  const activeItem = useActiveMediaItem();
  const activeId: string | null = (activeItem as any)?.mediaId ?? null;

  const queueIndex = useMemo(() => {
    if (activeId) {
      const k = items.findIndex((t) => t.id === activeId);
      if (k >= 0) return k;
    }
    return index;
  }, [activeId, items, index]);

  useEffect(() => {
    if (playerReady) return;
    playerReady = true;
    try {
      TrackPlayer.setupPlayer({ contentType: "music" });
      TrackPlayer.setCommands({
        capabilities: [
          PlayerCommand.PlayPause,
          PlayerCommand.Next,
          PlayerCommand.Previous,
          PlayerCommand.Seek,
        ],
      });
    } catch {}
  }, []);

  const playFrom = useCallback(
    (list: Track[], i: number) => {
      const ordered = shuffle ? shuffled(list, i) : list;
      const start = shuffle ? 0 : i;
      setItems(ordered);
      setIndex(start);
      try {
        TrackPlayer.setMediaItems(ordered.map(toItem), start);
        TrackPlayer.play();
      } catch {}
    },
    [shuffle],
  );

  const playAt = useCallback((i: number) => {
    try {
      TrackPlayer.skipToIndex(i);
      TrackPlayer.play();
    } catch {}
  }, []);

  const toggle = useCallback(() => {
    try {
      if (playing) TrackPlayer.pause();
      else TrackPlayer.play();
    } catch {}
  }, [playing]);

  const seek = useCallback((s: number) => {
    try {
      TrackPlayer.seekTo(s);
    } catch {}
  }, []);

  const next = useCallback(() => {
    try {
      TrackPlayer.skipToNext();
    } catch {}
  }, []);

  const prev = useCallback(() => {
    try {
      TrackPlayer.skipToPrevious();
    } catch {}
  }, []);

  const removeAt = useCallback(
    (i: number) => {
      if (i < 0 || i >= items.length) return;
      try {
        TrackPlayer.removeMediaItem(i);
      } catch {}
      setItems((prev) => prev.filter((_, k) => k !== i));
    },
    [items.length],
  );

  const moveTo = useCallback(
    (from: number, to: number) => {
      if (
        from === to ||
        from < 0 ||
        to < 0 ||
        from >= items.length ||
        to >= items.length
      )
        return;
      try {
        TrackPlayer.moveMediaItem(from, to);
      } catch {}
      setItems((prev) => {
        const copy = [...prev];
        const [moved] = copy.splice(from, 1);
        copy.splice(to, 0, moved);
        return copy;
      });
    },
    [items.length],
  );

  const playNext = useCallback(
    (t: Track) => {
      const at = Math.min(Math.max(queueIndex + 1, 0), items.length);
      try {
        TrackPlayer.insertMediaItem(at, toItem(t));
      } catch {}
      setItems((prev) => {
        const copy = [...prev];
        copy.splice(at, 0, t);
        return copy;
      });
    },
    [queueIndex, items.length],
  );

  const addLast = useCallback((t: Track) => {
    try {
      TrackPlayer.addMediaItem(toItem(t));
    } catch {}
    setItems((prev) => [...prev, t]);
  }, []);

  const toggleShuffle = useCallback(() => setShuffle((v) => !v), []);

  const cycleRepeat = useCallback(() => {
    setRepeat((r) => {
      const n: RepeatMode = r === "off" ? "all" : r === "all" ? "one" : "off";
      try {
        (TrackPlayer as any).setRepeatMode?.(
          n === "off" ? "off" : n === "one" ? "track" : "queue",
        );
      } catch {}
      return n;
    });
  }, []);

  const current = useMemo(() => {
    if (activeId) {
      const found = items.find((t) => t.id === activeId);
      if (found) return found;
    }
    return items[index] ?? null;
  }, [activeId, items, index]);

  const value = useMemo<PlayerCtxValue>(
    () => ({
      current,
      playing,
      position,
      duration: duration || current?.duration || 0,
      shuffle,
      repeat,
      queue: items,
      queueIndex,
      playFrom,
      playAt,
      toggle,
      seek,
      next,
      prev,
      toggleShuffle,
      cycleRepeat,
      removeAt,
      moveTo,
      playNext,
      addLast,
    }),
    [
      current,
      playing,
      position,
      duration,
      shuffle,
      repeat,
      items,
      queueIndex,
      playFrom,
      playAt,
      toggle,
      seek,
      next,
      prev,
      toggleShuffle,
      cycleRepeat,
      removeAt,
      moveTo,
      playNext,
      addLast,
    ],
  );

  return <PlayerCtx.Provider value={value}>{children}</PlayerCtx.Provider>;
};
