"use client";

import { useState, useCallback, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/context/ToastContext";
import {
  SpotifyArtist,
  SpotifyTrack,
  PlaylistConfig as PlaylistConfigType,
} from "@/types/spotify";
import { distributeTracksRoundRobin, generatePlaylistName } from "@/lib/utils";
import { useLanguage } from "@/context/LanguageContext";
import StepIndicator from "@/components/StepIndicator";
import ArtistSearch from "@/components/ArtistSearch";
import PlaylistConfigComponent from "@/components/PlaylistConfig";
import TrackList from "@/components/TrackList";
import LanguageSwitcher from "@/components/LanguageSwitcher";

export default function CreatePage() {
  const { isAuthenticated, isLoading } = useAuth();
  const router = useRouter();
  const { showToast } = useToast();
  const { t } = useLanguage();

  const STEPS = [t("steps.select"), t("steps.preview")];

  const [currentStep, setCurrentStep] = useState(1);
  const [selectedArtists, setSelectedArtists] = useState<SpotifyArtist[]>([]);
  const [config, setConfig] = useState<PlaylistConfigType>({
    name: "",
    durationMinutes: 120,
  });
  const [tracks, setTracks] = useState<SpotifyTrack[]>([]);
  const [isLoadingTracks, setIsLoadingTracks] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [playlistUrl, setPlaylistUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.push("/");
    }
  }, [isAuthenticated, isLoading, router]);

  const fetchTopTracks = useCallback(async () => {
    setIsLoadingTracks(true);
    try {
      const tracksByArtist: SpotifyTrack[][] = [];

      const topTrackResponses = await Promise.all(
        selectedArtists.map((a) => fetch(`/api/spotify/top-tracks/${a.id}`))
      );
      for (const response of topTrackResponses) {
        if (!response.ok) throw new Error("Failed to fetch tracks");
        const data = await response.json();
        tracksByArtist.push(data.tracks);
      }

      const targetMs = config.durationMinutes * 60 * 1000;
      const distributed = distributeTracksRoundRobin(tracksByArtist, targetMs);

      const currentDurationMs = distributed.reduce((sum, t) => sum + t.duration_ms, 0);
      if (currentDurationMs < targetMs) {
        const existingIds = new Set(distributed.map((t) => t.id));

        // Fetch album tracks for all artists in parallel
        const albumTracksByArtist: SpotifyTrack[][] = [];
        const albumResponses = await Promise.all(
          selectedArtists.map((a) => fetch(`/api/spotify/album-tracks/${a.id}`))
        );
        for (const res of albumResponses) {
          if (!res.ok) {
            albumTracksByArtist.push([]);
            continue;
          }
          const data = await res.json();
          // Filter out tracks already in the playlist
          const newTracks = (data.tracks as SpotifyTrack[]).filter(
            (t) => !existingIds.has(t.id)
          );
          albumTracksByArtist.push(newTracks);
        }

        // Distribute album tracks in round-robin, same as top tracks
        const extraTracks = distributeTracksRoundRobin(
          albumTracksByArtist,
          targetMs - currentDurationMs
        );

        // Mark new IDs so there are no duplicates
        for (const t of extraTracks) existingIds.add(t.id);

        setTracks([...distributed, ...extraTracks]);
      } else {
        setTracks(distributed);
      }
    } catch {
      showToast(t("toast.tracksFailed"), "error");
    } finally {
      setIsLoadingTracks(false);
    }
  }, [selectedArtists, config.durationMinutes, showToast, t]);

  const handleCreatePlaylist = async () => {
    setIsCreating(true);
    try {
      const playlistName =
        config.name || generatePlaylistName(selectedArtists, t("playlist.defaultName"));
      const trackUris = tracks.map((t) => t.uri);

      const response = await fetch("/api/spotify/playlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: playlistName, trackUris }),
      });

      if (!response.ok) throw new Error("Failed to create playlist");

      const data = await response.json();
      setPlaylistUrl(data.playlistUrl);
      showToast(t("toast.playlistCreated"), "success");
    } catch {
      showToast(t("toast.createFailed"), "error");
    } finally {
      setIsCreating(false);
    }
  };

  const removeTrack = (trackId: string) => {
    setTracks(tracks.filter((t) => t.id !== trackId));
  };

  const goToStep = (step: number) => {
    if (step === 2 && currentStep === 1) {
      fetchTopTracks();
    }
    setCurrentStep(step);
  };

  if (isLoading) {
    return (
      <main className="flex flex-1 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#1DB954] border-t-transparent" />
      </main>
    );
  }

  return (
    <main className="flex flex-1 flex-col px-4 py-8">
      <div className="mb-4 flex justify-end sm:absolute sm:top-4 sm:right-4 sm:mb-0">
        <LanguageSwitcher />
      </div>
      <div className="mx-auto w-full max-w-3xl">
        <h1 className="mb-2 text-center text-2xl font-bold sm:text-3xl">
          {t("create.heading")}
        </h1>
        <p className="mb-6 text-center text-gray-400">
          {t("create.subtitle")}
        </p>

        <StepIndicator steps={STEPS} currentStep={currentStep} />

        {/* Step 1: Search Artists + Configure */}
        {currentStep === 1 && (
          <div>
            <h2 className="mb-4 text-xl font-semibold">
              {t("step1.title")}
            </h2>
            <ArtistSearch
              selectedArtists={selectedArtists}
              onArtistsChange={setSelectedArtists}
            />
            <div className="mt-6">
              <PlaylistConfigComponent
                config={config}
                onConfigChange={setConfig}
                selectedArtists={selectedArtists}
              />
            </div>
            <div className="mt-6 flex justify-end">
              <button
                onClick={() => goToStep(2)}
                disabled={selectedArtists.length === 0}
                className="rounded-full bg-[#1DB954] px-6 py-2.5 font-medium text-white transition-colors hover:bg-[#1ed760] disabled:cursor-not-allowed disabled:bg-gray-600 disabled:text-gray-400"
              >
                {t("step1.next")}
              </button>
            </div>
          </div>
        )}

        {/* Step 2: Preview + Create */}
        {currentStep === 2 && (
          <div>
            <h2 className="mb-4 text-xl font-semibold">{t("step2.title")}</h2>
            {isLoadingTracks ? (
              <div className="space-y-3">
                {Array.from({ length: 5 }).map((_, i) => (
                  <div
                    key={i}
                    className="flex animate-pulse items-center gap-3 rounded-lg border border-gray-700 bg-gray-900 p-3"
                  >
                    <div className="h-4 w-6 rounded bg-gray-700" />
                    <div className="h-10 w-10 rounded bg-gray-700" />
                    <div className="flex-1 space-y-2">
                      <div className="h-4 w-3/4 rounded bg-gray-700" />
                      <div className="h-3 w-1/2 rounded bg-gray-700" />
                    </div>
                  </div>
                ))}
              </div>
            ) : playlistUrl ? (
              <div className="space-y-4 text-center">
                <div className="rounded-lg border border-[#1DB954]/30 bg-[#1DB954]/10 p-6">
                  <svg
                    className="mx-auto mb-4 h-12 w-12 text-[#1DB954]"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M5 13l4 4L19 7"
                    />
                  </svg>
                  <p className="mb-4 text-lg font-medium text-white">
                    {t("step2.success")}
                  </p>
                  <a
                    href={playlistUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-block rounded-full bg-[#1DB954] px-8 py-3 font-semibold text-white transition-all hover:bg-[#1ed760] hover:scale-105"
                  >
                    {t("step2.openSpotify")}
                  </a>
                </div>
                <button
                  onClick={() => {
                    setCurrentStep(1);
                    setSelectedArtists([]);
                    setTracks([]);
                    setConfig({ name: "", durationMinutes: 120 });
                    setPlaylistUrl(null);
                  }}
                  className="text-gray-400 underline hover:text-white"
                >
                  {t("step2.createAnother")}
                </button>
              </div>
            ) : (
              <>
                <TrackList tracks={tracks} onRemoveTrack={removeTrack} />
                <div className="mt-6 flex items-center justify-between">
                  <button
                    onClick={() => goToStep(1)}
                    className="rounded-full border border-gray-600 px-6 py-2.5 font-semibold text-gray-300 transition-all hover:border-white hover:text-white hover:scale-105"
                  >
                    {t("step2.back")}
                  </button>
                  <button
                    onClick={handleCreatePlaylist}
                    disabled={isCreating || tracks.length === 0}
                    className="rounded-full bg-[#1DB954] px-6 py-2.5 font-semibold text-white transition-all hover:bg-[#1ed760] hover:scale-105 disabled:cursor-not-allowed disabled:bg-gray-600 disabled:hover:scale-100"
                  >
                    {isCreating ? (
                      <span className="flex items-center gap-2">
                        <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                        {t("step2.creating")}
                      </span>
                    ) : (
                      t("step2.createButton")
                    )}
                  </button>
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </main>
  );
}
