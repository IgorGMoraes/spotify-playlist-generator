import {
  formatDuration,
  formatTotalDuration,
  distributeTracksRoundRobin,
  generatePlaylistName,
} from "./utils";
import { SpotifyArtist, SpotifyTrack } from "@/types/spotify";

describe("formatDuration", () => {
  it("formats 0ms as 0:00", () => {
    expect(formatDuration(0)).toBe("0:00");
  });

  it("formats seconds with leading zero", () => {
    expect(formatDuration(5000)).toBe("0:05");
  });

  it("formats minutes and seconds", () => {
    expect(formatDuration(195000)).toBe("3:15");
  });

  it("formats large values", () => {
    expect(formatDuration(3600000)).toBe("60:00");
  });
});

describe("formatTotalDuration", () => {
  it("formats minutes only", () => {
    expect(formatTotalDuration(1800000)).toBe("30min");
  });

  it("formats hours only", () => {
    expect(formatTotalDuration(3600000)).toBe("1h");
  });

  it("formats hours and minutes", () => {
    expect(formatTotalDuration(5400000)).toBe("1h 30min");
  });

  it("formats zero", () => {
    expect(formatTotalDuration(0)).toBe("0min");
  });
});

describe("distributeTracksRoundRobin", () => {
  const makeTrack = (id: string, durationMs: number): SpotifyTrack => ({
    id,
    name: `Track ${id}`,
    duration_ms: durationMs,
    uri: `spotify:track:${id}`,
    artists: [{ id: "a1", name: "Artist 1" }],
    album: { name: "Album", images: [] },
    external_urls: { spotify: `https://open.spotify.com/track/${id}` },
  });

  it("distributes tracks round-robin between artists", () => {
    const artist1Tracks = [
      makeTrack("1a", 180000),
      makeTrack("1b", 180000),
    ];
    const artist2Tracks = [
      makeTrack("2a", 180000),
      makeTrack("2b", 180000),
    ];

    const result = distributeTracksRoundRobin(
      [artist1Tracks, artist2Tracks],
      720000 // 12 minutes
    );

    expect(result.length).toBe(4);
    expect(result[0].id).toBe("1a");
    expect(result[1].id).toBe("2a");
    expect(result[2].id).toBe("1b");
    expect(result[3].id).toBe("2b");
  });

  it("stops when target duration is reached", () => {
    const tracks = [
      [makeTrack("1a", 180000), makeTrack("1b", 180000)],
      [makeTrack("2a", 180000), makeTrack("2b", 180000)],
    ];

    const result = distributeTracksRoundRobin(tracks, 360000); // 6 minutes
    expect(result.length).toBe(2);
  });

  it("handles empty input", () => {
    const result = distributeTracksRoundRobin([], 600000);
    expect(result).toEqual([]);
  });

  it("handles single artist", () => {
    const tracks = [[makeTrack("1", 120000), makeTrack("2", 120000)]];
    const result = distributeTracksRoundRobin(tracks, 300000);
    expect(result.length).toBe(2);
  });
});

describe("generatePlaylistName", () => {
  const makeArtist = (genres: string[]): SpotifyArtist => ({
    id: "1",
    name: "Test",
    genres,
    images: [],
    popularity: 50,
    external_urls: { spotify: "" },
  });

  it("returns default name when no genres", () => {
    const result = generatePlaylistName([makeArtist([])]);
    expect(result).toBe("My Playlist Mix");
  });

  it("uses top genre for single-genre result", () => {
    const result = generatePlaylistName([makeArtist(["indie rock"])]);
    expect(result).toContain("Indie Rock");
  });

  it("uses top two genres for multi-genre result", () => {
    const artists = [
      makeArtist(["pop", "dance"]),
      makeArtist(["pop", "r&b"]),
    ];
    const result = generatePlaylistName(artists);
    expect(result).toContain("Pop");
    expect(result).toContain("&");
  });

  it("capitalizes genre words", () => {
    const result = generatePlaylistName([
      makeArtist(["indie rock"]),
      makeArtist(["indie rock", "alternative"]),
    ]);
    expect(result).toMatch(/^[A-Z]/);
  });
});
