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

  const STEPS = [t("steps.artists"), t("steps.configure"), t("steps.preview"), t("steps.create")];

  const [currentStep, setCurrentStep] = useState(1);
  const [selectedArtists, setSelectedArtists] = useState<SpotifyArtist[]>([]);
  const [config, setConfig] = useState<PlaylistConfigType>({
    name: "",
    durationMinutes: 60,
    tracksPerArtist: 5,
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

      for (const artist of selectedArtists) {
        const response = await fetch(
          `/api/spotify/top-tracks/${artist.id}`
        );
        if (!response.ok) throw new Error("Failed to fetch tracks");
        const data = await response.json();
        tracksByArtist.push(data.tracks.slice(0, config.tracksPerArtist));
      }

      const distributed = distributeTracksRoundRobin(
        tracksByArtist,
        config.durationMinutes * 60 * 1000
      );
      setTracks(distributed);
    } catch {
      showToast(t("toast.tracksFailed"), "error");
    } finally {
      setIsLoadingTracks(false);
    }
  }, [selectedArtists, config.tracksPerArtist, config.durationMinutes, showToast]);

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
    if (step === 3 && currentStep === 2) {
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
      <div className="absolute top-4 right-4">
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

        {/* Step 1: Search & Select Artists */}
        {currentStep === 1 && (
          <div>
            <h2 className="mb-4 text-xl font-semibold">
              {t("step1.title")}
            </h2>
            <ArtistSearch
              selectedArtists={selectedArtists}
              onArtistsChange={setSelectedArtists}
            />
            <div className="mt-6 flex justify-end">
              <button
                onClick={() => goToStep(2)}
                disabled={selectedArtists.length === 0}
                className="rounded-lg bg-[#1DB954] px-6 py-2.5 font-medium text-white transition-colors hover:bg-[#1ed760] disabled:cursor-not-allowed disabled:bg-gray-600 disabled:text-gray-400"
              >
                {t("step1.next")}
              </button>
            </div>
          </div>
        )}

        {/* Step 2: Configure Playlist */}
        {currentStep === 2 && (
          <div>
            <h2 className="mb-4 text-xl font-semibold">
              {t("step2.title")}
            </h2>
            <PlaylistConfigComponent
              config={config}
              onConfigChange={setConfig}
              selectedArtists={selectedArtists}
            />
            <div className="mt-6 flex justify-between">
              <button
                onClick={() => goToStep(1)}
                className="rounded-lg border border-gray-600 px-6 py-2.5 font-medium text-gray-300 transition-colors hover:bg-gray-800"
              >
                {t("step2.back")}
              </button>
              <button
                onClick={() => goToStep(3)}
                className="rounded-lg bg-[#1DB954] px-6 py-2.5 font-medium text-white transition-colors hover:bg-[#1ed760]"
              >
                {t("step2.next")}
              </button>
            </div>
          </div>
        )}

        {/* Step 3: Preview Tracks */}
        {currentStep === 3 && (
          <div>
            <h2 className="mb-4 text-xl font-semibold">{t("step3.title")}</h2>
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
            ) : (
              <TrackList tracks={tracks} onRemoveTrack={removeTrack} />
            )}
            <div className="mt-6 flex justify-between">
              <button
                onClick={() => goToStep(2)}
                className="rounded-lg border border-gray-600 px-6 py-2.5 font-medium text-gray-300 transition-colors hover:bg-gray-800"
              >
                {t("step3.back")}
              </button>
              <button
                onClick={() => goToStep(4)}
                disabled={tracks.length === 0}
                className="rounded-lg bg-[#1DB954] px-6 py-2.5 font-medium text-white transition-colors hover:bg-[#1ed760] disabled:cursor-not-allowed disabled:bg-gray-600 disabled:text-gray-400"
              >
                {t("step3.next")}
              </button>
            </div>
          </div>
        )}

        {/* Step 4: Create Playlist */}
        {currentStep === 4 && (
          <div className="text-center">
            <h2 className="mb-4 text-xl font-semibold">{t("step4.title")}</h2>
            {playlistUrl ? (
              <div className="space-y-4">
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
                    {t("step4.success")}
                  </p>
                  <a
                    href={playlistUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-block rounded-full bg-[#1DB954] px-8 py-3 font-semibold text-white transition-all hover:bg-[#1ed760] hover:scale-105"
                  >
                    {t("step4.openSpotify")}
                  </a>
                </div>
                <button
                  onClick={() => {
                    setCurrentStep(1);
                    setSelectedArtists([]);
                    setTracks([]);
                    setConfig({
                      name: "",
                      durationMinutes: 60,
                      tracksPerArtist: 5,
                    });
                    setPlaylistUrl(null);
                  }}
                  className="text-gray-400 underline hover:text-white"
                >
                  {t("step4.createAnother")}
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                <p className="text-gray-400">
                  {config.name
                    ? t("step4.confirm", { name: config.name, count: tracks.length })
                    : t("step4.confirmFallback", { count: tracks.length })}
                </p>
                <button
                  onClick={handleCreatePlaylist}
                  disabled={isCreating}
                  className="rounded-full bg-[#1DB954] px-8 py-3 font-semibold text-white transition-all hover:bg-[#1ed760] hover:scale-105 disabled:cursor-not-allowed disabled:bg-gray-600"
                >
                  {isCreating ? (
                    <span className="flex items-center gap-2">
                      <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                      {t("step4.creating")}
                    </span>
                  ) : (
                    t("step4.createButton")
                  )}
                </button>
                <div className="mt-4">
                  <button
                    onClick={() => goToStep(3)}
                    className="text-gray-400 underline hover:text-white"
                  >
                    {t("step4.backToPreview")}
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </main>
  );
}
