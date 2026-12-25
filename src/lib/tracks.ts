import {
  AssetField,
  MediaType,
  Query,
  requestPermissionsAsync,
} from "expo-media-library";

export type Track = {
  id: string;
  title: string;
  artist: string;
  uri: string;
  duration: number;
};

const AUDIO_EXT = /\.(mp3|m4a|aac|wav|ogg|opus|flac|amr|3gp|webm|mp4)$/i;

function clean(raw: string) {
  let s = raw.replace(AUDIO_EXT, "").replace(/_/g, " ").trim();
  s = s.replace(/\s*\(\d+\)\s*$/, "");
  s = s.replace(/^\d{1,3}[\s._-]+(?=\D)/, "");
  return s.trim();
}

function isJunk(s: string) {
  if (!s) return true;
  if (/^\d{4,}$/.test(s)) return true;
  if (/^[0-9a-f]{16,}$/i.test(s.replace(/\s/g, ""))) return true;
  if (/^(audio|video|record|recording|new)[\s-]*\d*$/i.test(s)) return true;
  return false;
}

export const parseName = (filename: string) => {
  const base = clean(filename);

  const wa = base.match(/^(AUD|PTT)[\s-]*(\d{4})(\d{2})(\d{2})[\s-]*WA\d+/i);
  if (wa) {
    return { artist: "واتساب", title: `تسجيل ${wa[3]}/${wa[2]}/${wa[4]}` };
  }

  const tg = base.match(/^audio[\s-]*(\d{4})-(\d{2})-(\d{2})[\s_-]/i);
  if (tg) {
    return { artist: "تيليجرام", title: `تسجيل ${tg[3]}/${tg[2]}/${tg[1]}` };
  }

  const parts = base.split(" - ");
  if (parts.length >= 2) {
    const artist = parts[0].trim();
    const title = parts.slice(1).join(" - ").trim();
    if (!isJunk(artist) && !isJunk(title)) return { artist, title };
    if (isJunk(artist)) return { artist: "فنان غير معروف", title };
  }

  if (isJunk(base)) return { artist: "ملف صوتي", title: "بدون اسم" };

  return { artist: "فنان غير معروف", title: base };
};

export const loadTracks = async (): Promise<Track[]> => {
  const perm = await requestPermissionsAsync(false, ["audio"]);
  if (!perm.granted) return [];

  const PAGE = 100;
  const tracks: Track[] = [];

  for (let offset = 0; ; offset += PAGE) {
    const page = await new Query()
      .eq(AssetField.MEDIA_TYPE, MediaType.AUDIO)
      .limit(PAGE)
      .offset(offset)
      .exe();

    for (const asset of page) {
      const info = await asset.getInfo();
      if (!info.uri) continue;
      const { title, artist } = parseName(info.filename ?? "");
      tracks.push({
        id: info.id,
        title,
        artist,
        uri: info.uri,
        duration: Math.round((info.duration ?? 0) / 1000),
      });
    }

    if (page.length < PAGE) break;
  }

  return tracks.sort((a, b) => a.title.localeCompare(b.title, "ar"));
};
