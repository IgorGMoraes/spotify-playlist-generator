"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/context/ToastContext";
import {
  SpotifyArtist,
  PlaylistConfig as PlaylistConfigType,
} from "@/types/spotify";
import { useLanguage } from "@/context/LanguageContext";
import { usePlaylistBuilder } from "@/hooks/usePlaylistBuilder";
import StepIndicator from "@/components/StepIndicator";
import ArtistSearch from "@/components/ArtistSearch";
import PlaylistConfigComponent from "@/components/PlaylistConfig";
import TrackList from "@/components/TrackList";
import LanguageSwitcher from "@/components/LanguageSwitcher";

export default function CreatePage() {
  const { isAuthenticated, isLoading, logout } = useAuth();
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

  const {
    tracks,
    isLoadingTracks,
    isCreating,
    playlistUrl,
    generateTracks,
    handleCreatePlaylist,
    removeTrack,
    reset,
  } = usePlaylistBuilder();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.push("/");
    }
  }, [isAuthenticated, isLoading, router]);

  const goToStep = async (step: number) => {
    if (step === 2 && currentStep === 1) {
      try {
        await generateTracks(selectedArtists, config);
      } catch {
        showToast(t("toast.tracksFailed"), "error");
      }
    }
    setCurrentStep(step);
  };

  const onCreatePlaylist = async () => {
    try {
      await handleCreatePlaylist(selectedArtists, config, t("playlist.defaultName"));
      showToast(t("toast.playlistCreated"), "success");
    } catch {
      showToast(t("toast.createFailed"), "error");
    }
  };

  const onCreateAnother = () => {
    setCurrentStep(1);
    setSelectedArtists([]);
    setConfig({ name: "", durationMinutes: 120 });
    reset();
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
      <div className="mb-4 flex items-center justify-between sm:mb-0">
        <button
          onClick={logout}
          className="flex items-center gap-1 rounded-full p-2 text-gray-500 transition-colors hover:text-white sm:absolute sm:top-4 sm:left-4"
          title={t("logout")}
        >
          <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
          </svg>
        </button>
        <div className="sm:absolute sm:top-4 sm:right-4">
          <LanguageSwitcher />
        </div>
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
                  onClick={onCreateAnother}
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
                    onClick={onCreatePlaylist}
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
