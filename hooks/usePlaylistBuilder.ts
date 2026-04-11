"use client";

import { useState, useCallback } from "react";
import { SpotifyArtist, SpotifyTrack, PlaylistConfig } from "@/types/spotify";
import { distributeTracksRoundRobin, generatePlaylistName } from "@/lib/utils";
import {
  fetchTopTracks,
  fetchAlbumTracks,
  createPlaylist,
  buildLogParams,
} from "@/lib/spotify-client";

export function usePlaylistBuilder() {
  const [tracks, setTracks] = useState<SpotifyTrack[]>([]);
  const [isLoadingTracks, setIsLoadingTracks] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [playlistUrl, setPlaylistUrl] = useState<string | null>(null);

  const generateTracks = useCallback(
    async (artists: SpotifyArtist[], config: PlaylistConfig) => {
      setIsLoadingTracks(true);

      // 1. Fetch top tracks for all artists in parallel
      const logParams = buildLogParams(artists, config.durationMinutes);
      const tracksByArtist = await Promise.all(
        artists.map((a, i) => fetchTopTracks(a.id, i === 0 ? logParams : ""))
      );

      const targetMs = config.durationMinutes * 60 * 1000;
      const distributed = distributeTracksRoundRobin(tracksByArtist, targetMs);

      // 2. If top tracks aren't enough, fill with album tracks
      const currentDurationMs = distributed.reduce(
        (sum, t) => sum + t.duration_ms,
        0
      );

      if (currentDurationMs >= targetMs) {
        setTracks(distributed);
        setIsLoadingTracks(false);
        return;
      }

      const existingIds = new Set(distributed.map((t) => t.id));
      const albumTracksByArtist = await Promise.all(
        artists.map((a) => fetchAlbumTracks(a.id))
      );

      const filteredAlbumTracks = albumTracksByArtist.map((tracks) =>
        tracks.filter((t) => !existingIds.has(t.id))
      );

      const extraTracks = distributeTracksRoundRobin(
        filteredAlbumTracks,
        targetMs - currentDurationMs
      );

      setTracks([...distributed, ...extraTracks]);
      setIsLoadingTracks(false);
    },
    []
  );

  const handleCreatePlaylist = useCallback(
    async (artists: SpotifyArtist[], config: PlaylistConfig, defaultName: string) => {
      setIsCreating(true);
      const name = config.name || generatePlaylistName(artists, defaultName);
      const trackUris = tracks.map((t) => t.uri);
      const url = await createPlaylist(name, trackUris);
      setPlaylistUrl(url);
      setIsCreating(false);
      return url;
    },
    [tracks]
  );

  const removeTrack = useCallback(
    (trackId: string) => {
      setTracks((prev) => prev.filter((t) => t.id !== trackId));
    },
    []
  );

  const reset = useCallback(() => {
    setTracks([]);
    setPlaylistUrl(null);
  }, []);

  return {
    tracks,
    isLoadingTracks,
    isCreating,
    playlistUrl,
    generateTracks,
    handleCreatePlaylist,
    removeTrack,
    reset,
  };
}
