import {
  SpotifySearchResponse,
  SpotifyTopTracksResponse,
  SpotifyArtistAlbumsResponse,
  SpotifyAlbumTracksResponse,
  SpotifyTrack,
  SpotifyUser,
  SpotifyPlaylist,
} from "@/types/spotify";

const SPOTIFY_API_BASE = "https://api.spotify.com/v1";

/**
 * Fetch with automatic retry on rate limit (429) using exponential backoff
 */
async function fetchWithRetry(
  url: string,
  options: RequestInit,
  maxRetries = 3
): Promise<Response> {
  let lastResponse: Response | null = null;

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    const response = await fetch(url, options);

    if (response.status !== 429 || attempt === maxRetries) {
      return response;
    }

    lastResponse = response;
    const retryAfter = response.headers.get("Retry-After");
    const waitMs = retryAfter
      ? parseInt(retryAfter, 10) * 1000
      : Math.pow(2, attempt) * 1000;
    await new Promise((resolve) => setTimeout(resolve, waitMs));
  }

  return lastResponse!;
}

/**
 * Search for artists on Spotify
 */
export async function searchArtists(
  query: string,
  accessToken: string
): Promise<SpotifySearchResponse> {
  const params = new URLSearchParams({
    q: query,
    type: "artist",
    limit: "20",
  });

  const response = await fetchWithRetry(
    `${SPOTIFY_API_BASE}/search?${params}`,
    {
      headers: { Authorization: `Bearer ${accessToken}` },
    }
  );

  if (!response.ok) {
    throw new Error(`Search failed: ${response.status}`);
  }

  return response.json();
}

/**
 * Get top tracks for an artist
 */
export async function getArtistTopTracks(
  artistId: string,
  accessToken: string
): Promise<SpotifyTopTracksResponse> {
  const response = await fetchWithRetry(
    `${SPOTIFY_API_BASE}/artists/${encodeURIComponent(artistId)}/top-tracks`,
    {
      headers: { Authorization: `Bearer ${accessToken}` },
    }
  );

  if (!response.ok) {
    throw new Error(`Failed to get top tracks: ${response.status}`);
  }

  return response.json();
}

/**
 * Get tracks from an artist's albums, sorted by popularity (descending).
 * Fetches albums, collects track IDs, then batch-fetches full track details.
 */
export async function getArtistAlbumTracks(
  artistId: string,
  accessToken: string
): Promise<SpotifyTrack[]> {
  const headers = { Authorization: `Bearer ${accessToken}` };

  // 1. Get artist albums (albums + singles, up to 10)
  const albumsRes = await fetchWithRetry(
    `${SPOTIFY_API_BASE}/artists/${encodeURIComponent(artistId)}/albums?include_groups=album,single&limit=10`,
    { headers }
  );
  if (!albumsRes.ok) return [];

  const albumsData: SpotifyArtistAlbumsResponse = await albumsRes.json();
  const albumIds = albumsData.items.map((a) => a.id);
  if (albumIds.length === 0) return [];

  // 2. Collect track IDs from all albums in parallel
  const trackIds: string[] = [];
  const albumTrackResponses = await Promise.all(
    albumIds.map((id) =>
      fetchWithRetry(
        `${SPOTIFY_API_BASE}/albums/${encodeURIComponent(id)}/tracks?limit=50`,
        { headers }
      )
    )
  );
  for (const res of albumTrackResponses) {
    if (!res.ok) continue;
    const tracksData: SpotifyAlbumTracksResponse = await res.json();
    for (const item of tracksData.items) {
      trackIds.push(item.id);
    }
  }

  if (trackIds.length === 0) return [];

  // 3. Batch fetch full track details (with popularity) in parallel — max 50 per request
  const uniqueIds = [...new Set(trackIds)];
  const batchResponses = await Promise.all(
    Array.from({ length: Math.ceil(uniqueIds.length / 50) }, (_, i) => {
      const batch = uniqueIds.slice(i * 50, (i + 1) * 50);
      return fetchWithRetry(
        `${SPOTIFY_API_BASE}/tracks?ids=${batch.join(",")}`,
        { headers }
      );
    })
  );

  const fullTracks: SpotifyTrack[] = [];
  for (const res of batchResponses) {
    if (!res.ok) continue;
    const data: { tracks: (SpotifyTrack & { popularity?: number })[] } = await res.json();
    fullTracks.push(...data.tracks.filter(Boolean));
  }

  // 4. Sort by popularity descending
  fullTracks.sort((a, b) => ((b as { popularity?: number }).popularity ?? 0) - ((a as { popularity?: number }).popularity ?? 0));

  return fullTracks;
}

/**
 * Get current user profile
 */
export async function getCurrentUser(
  accessToken: string
): Promise<SpotifyUser> {
  const response = await fetchWithRetry(`${SPOTIFY_API_BASE}/me`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });

  if (!response.ok) {
    throw new Error(`Failed to get user: ${response.status}`);
  }

  return response.json();
}

/**
 * Create a playlist for a user
 */
export async function createPlaylist(
  userId: string,
  name: string,
  accessToken: string
): Promise<SpotifyPlaylist> {
  const response = await fetchWithRetry(
    `${SPOTIFY_API_BASE}/users/${encodeURIComponent(userId)}/playlists`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        name,
        public: true,
        description: "Created with Spotify Playlist Generator",
      }),
    }
  );

  if (!response.ok) {
    throw new Error(`Failed to create playlist: ${response.status}`);
  }

  return response.json();
}

/**
 * Add tracks to a playlist
 */
export async function addTracksToPlaylist(
  playlistId: string,
  trackUris: string[],
  accessToken: string
): Promise<void> {
  // Spotify API allows max 100 tracks per request
  const chunks: string[][] = [];
  for (let i = 0; i < trackUris.length; i += 100) {
    chunks.push(trackUris.slice(i, i + 100));
  }

  for (const chunk of chunks) {
    const response = await fetchWithRetry(
      `${SPOTIFY_API_BASE}/playlists/${encodeURIComponent(playlistId)}/tracks`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ uris: chunk }),
      }
    );

    if (!response.ok) {
      throw new Error(`Failed to add tracks: ${response.status}`);
    }
  }
}
