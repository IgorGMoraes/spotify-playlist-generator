import { SpotifyArtist, SpotifyTrack } from "@/types/spotify";

export async function fetchTopTracks(artistId: string, logParams = ""): Promise<SpotifyTrack[]> {
  const response = await fetch(`/api/spotify/top-tracks/${artistId}${logParams}`);
  if (!response.ok) throw new Error("Failed to fetch top tracks");
  const data = await response.json();
  return data.tracks;
}

export async function fetchAlbumTracks(artistId: string): Promise<SpotifyTrack[]> {
  const response = await fetch(`/api/spotify/album-tracks/${artistId}`);
  if (!response.ok) return [];
  const data = await response.json();
  return data.tracks;
}

export async function createPlaylist(
  name: string,
  trackUris: string[]
): Promise<string> {
  const response = await fetch("/api/spotify/playlist", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, trackUris }),
  });
  if (!response.ok) throw new Error("Failed to create playlist");
  const data = await response.json();
  return data.playlistUrl;
}

export function buildLogParams(artists: SpotifyArtist[], durationMinutes: number): string {
  const names = artists.map((a) => a.name).join(", ");
  return `?log=1&artists=${encodeURIComponent(names)}&duration=${durationMinutes}`;
}
