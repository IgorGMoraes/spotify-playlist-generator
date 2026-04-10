// Spotify API type definitions

export interface SpotifyImage {
  url: string;
  height: number | null;
  width: number | null;
}

export interface SpotifyArtist {
  id: string;
  name: string;
  genres: string[];
  images: SpotifyImage[];
  popularity: number;
  external_urls: {
    spotify: string;
  };
}

export interface SpotifyTrack {
  id: string;
  name: string;
  duration_ms: number;
  uri: string;
  artists: Pick<SpotifyArtist, "id" | "name">[];
  album: {
    name: string;
    images: SpotifyImage[];
  };
  external_urls: {
    spotify: string;
  };
}

export interface SpotifyUser {
  id: string;
  display_name: string;
  email: string;
  images: SpotifyImage[];
}

export interface SpotifyPlaylist {
  id: string;
  name: string;
  external_urls: {
    spotify: string;
  };
}

export interface SpotifySearchResponse {
  artists: {
    items: SpotifyArtist[];
    total: number;
  };
}

export interface SpotifyTopTracksResponse {
  tracks: SpotifyTrack[];
}

export interface SpotifyAlbum {
  id: string;
  name: string;
  album_type: string;
}

export interface SpotifyArtistAlbumsResponse {
  items: SpotifyAlbum[];
  next: string | null;
}

export interface SpotifyAlbumTracksResponse {
  items: { id: string }[];
  next: string | null;
}

export interface PlaylistConfig {
  name: string;
  durationMinutes: number;
}
