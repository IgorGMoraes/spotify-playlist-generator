import { searchArtists, getArtistTopTracks, createPlaylist, addTracksToPlaylist } from "./spotify";

// Mock global fetch
const mockFetch = jest.fn();
global.fetch = mockFetch;

beforeEach(() => {
  mockFetch.mockReset();
});

describe("searchArtists", () => {
  it("calls Spotify search API with correct params", async () => {
    const mockResponse = {
      artists: { items: [], total: 0 },
    };
    mockFetch.mockResolvedValueOnce({
      ok: true,
      status: 200,
      json: () => Promise.resolve(mockResponse),
    });

    const result = await searchArtists("radiohead", "test-token");

    expect(mockFetch).toHaveBeenCalledWith(
      expect.stringContaining("/search?"),
      expect.objectContaining({
        headers: { Authorization: "Bearer test-token" },
      })
    );
    expect(result).toEqual(mockResponse);
  });

  it("throws on non-OK response", async () => {
    mockFetch.mockResolvedValueOnce({
      ok: false,
      status: 500,
      headers: new Headers(),
    });

    await expect(searchArtists("test", "token")).rejects.toThrow(
      "Search failed: 500"
    );
  });

  it("retries on 429 status", async () => {
    mockFetch
      .mockResolvedValueOnce({
        ok: false,
        status: 429,
        headers: new Headers({ "Retry-After": "0" }),
      })
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: () => Promise.resolve({ artists: { items: [], total: 0 } }),
      });

    const result = await searchArtists("test", "token");
    expect(mockFetch).toHaveBeenCalledTimes(2);
    expect(result.artists.items).toEqual([]);
  });
});

describe("getArtistTopTracks", () => {
  it("calls correct endpoint", async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      status: 200,
      json: () => Promise.resolve({ tracks: [] }),
    });

    await getArtistTopTracks("artist123", "test-token");

    expect(mockFetch).toHaveBeenCalledWith(
      expect.stringContaining("/artists/artist123/top-tracks"),
      expect.objectContaining({
        headers: { Authorization: "Bearer test-token" },
      })
    );
  });

  it("throws on error", async () => {
    mockFetch.mockResolvedValueOnce({
      ok: false,
      status: 404,
      headers: new Headers(),
    });

    await expect(getArtistTopTracks("bad-id", "token")).rejects.toThrow(
      "Failed to get top tracks: 404"
    );
  });
});

describe("createPlaylist", () => {
  it("creates playlist with correct payload", async () => {
    const mockPlaylist = {
      id: "playlist1",
      name: "My Playlist",
      external_urls: { spotify: "https://open.spotify.com/playlist/1" },
    };
    mockFetch.mockResolvedValueOnce({
      ok: true,
      status: 201,
      json: () => Promise.resolve(mockPlaylist),
    });

    const result = await createPlaylist("user1", "My Playlist", "token");

    expect(mockFetch).toHaveBeenCalledWith(
      expect.stringContaining("/users/user1/playlists"),
      expect.objectContaining({
        method: "POST",
        body: expect.stringContaining("My Playlist"),
      })
    );
    expect(result).toEqual(mockPlaylist);
  });
});

describe("addTracksToPlaylist", () => {
  it("sends track URIs", async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      status: 201,
      json: () => Promise.resolve({}),
    });

    await addTracksToPlaylist(
      "playlist1",
      ["spotify:track:1", "spotify:track:2"],
      "token"
    );

    expect(mockFetch).toHaveBeenCalledWith(
      expect.stringContaining("/playlists/playlist1/tracks"),
      expect.objectContaining({
        method: "POST",
        body: JSON.stringify({
          uris: ["spotify:track:1", "spotify:track:2"],
        }),
      })
    );
  });

  it("chunks requests for more than 100 tracks", async () => {
    mockFetch
      .mockResolvedValueOnce({ ok: true, status: 201, json: () => Promise.resolve({}) })
      .mockResolvedValueOnce({ ok: true, status: 201, json: () => Promise.resolve({}) });

    const uris = Array.from({ length: 150 }, (_, i) => `spotify:track:${i}`);
    await addTracksToPlaylist("playlist1", uris, "token");

    expect(mockFetch).toHaveBeenCalledTimes(2);
  });
});
