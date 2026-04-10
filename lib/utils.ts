import { SpotifyArtist, SpotifyTrack } from "@/types/spotify";

/**
 * Format milliseconds to mm:ss string
 */
export function formatDuration(ms: number): string {
  const totalSeconds = Math.floor(ms / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${seconds.toString().padStart(2, "0")}`;
}

/**
 * Format total milliseconds to a human-readable string (e.g. "1h 23min")
 */
export function formatTotalDuration(ms: number): string {
  const totalMinutes = Math.floor(ms / 60000);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  if (hours === 0) return `${minutes}min`;
  if (minutes === 0) return `${hours}h`;
  return `${hours}h ${minutes}min`;
}

/**
 * Distribute tracks from multiple artists in round-robin fashion
 * until reaching the desired duration
 */
export function distributeTracksRoundRobin(
  tracksByArtist: SpotifyTrack[][],
  targetDurationMs: number
): SpotifyTrack[] {
  const result: SpotifyTrack[] = [];
  let totalDurationMs = 0;
  const indices = tracksByArtist.map(() => 0);
  let hasMore = true;

  while (hasMore && totalDurationMs < targetDurationMs) {
    hasMore = false;
    for (let i = 0; i < tracksByArtist.length; i++) {
      const artistTracks = tracksByArtist[i];
      if (indices[i] < artistTracks.length) {
        const track = artistTracks[indices[i]];
        if (totalDurationMs + track.duration_ms > targetDurationMs * 1.1) {
          // Allow 10% overflow to avoid cutting too short
          if (result.length > 0) continue;
        }
        result.push(track);
        totalDurationMs += track.duration_ms;
        indices[i]++;
        hasMore = true;
        if (totalDurationMs >= targetDurationMs) break;
      }
    }
  }

  return result;
}

/**
 * Generate a playlist name based on the most common genres of selected artists
 */
export function generatePlaylistName(artists: SpotifyArtist[], defaultName = "My Playlist Mix"): string {
  const genreCount = new Map<string, number>();

  for (const artist of artists) {
    for (const genre of artist.genres) {
      genreCount.set(genre, (genreCount.get(genre) || 0) + 1);
    }
  }

  const sortedGenres = [...genreCount.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([genre]) => genre);

  if (sortedGenres.length === 0) {
    return defaultName;
  }

  const suffixes = ["Mix", "Vibes", "Session", "Collection", "Blend"];
  const suffix = suffixes[Math.floor(Math.random() * suffixes.length)];

  const capitalize = (s: string) =>
    s
      .split(" ")
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join(" ");

  if (sortedGenres.length === 1) {
    return `${capitalize(sortedGenres[0])} ${suffix}`;
  }

  const topGenres = sortedGenres.slice(0, 2).map(capitalize);
  return `${topGenres[0]} & ${topGenres[1]} ${suffix}`;
}

/**
 * Generate a cryptographically random string for PKCE
 */
export function generateRandomString(length: number): string {
  const possible =
    "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  const values = crypto.getRandomValues(new Uint8Array(length));
  return Array.from(values)
    .map((x) => possible[x % possible.length])
    .join("");
}

/**
 * Generate code challenge from code verifier for PKCE
 */
export async function generateCodeChallenge(
  codeVerifier: string
): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(codeVerifier);
  const digest = await crypto.subtle.digest("SHA-256", data);
  return btoa(String.fromCharCode(...new Uint8Array(digest)))
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}
