"use client";

import { DURATION_OPTIONS, PlaylistConfig as PlaylistConfigType } from "@/types/spotify";
import { SpotifyArtist } from "@/types/spotify";
import { generatePlaylistName } from "@/lib/utils";
import { useEffect } from "react";
import { useLanguage } from "@/context/LanguageContext";
import type { TranslationKey } from "@/i18n/en";

interface PlaylistConfigProps {
  config: PlaylistConfigType;
  onConfigChange: (config: PlaylistConfigType) => void;
  selectedArtists: SpotifyArtist[];
}

export default function PlaylistConfig({
  config,
  onConfigChange,
  selectedArtists,
}: PlaylistConfigProps) {
  const { t } = useLanguage();

  const DURATION_OPTIONS_I18N = DURATION_OPTIONS.map((opt) => ({
    ...opt,
    label: t(`duration.${opt.value === 15 ? "15min" : opt.value === 30 ? "30min" : opt.value === 60 ? "1h" : opt.value === 90 ? "1h30" : "2h"}` as TranslationKey),
  }));

  useEffect(() => {
    if (!config.name && selectedArtists.length > 0) {
      onConfigChange({
        ...config,
        name: generatePlaylistName(selectedArtists, t("playlist.defaultName")),
      });
    }
  }, [selectedArtists, config, onConfigChange]);

  return (
    <div className="space-y-6">
      <div>
        <label
          htmlFor="playlist-name"
          className="mb-2 block text-sm font-medium text-gray-300"
        >
          {t("step2.playlistName")}
        </label>
        <input
          id="playlist-name"
          type="text"
          value={config.name}
          onChange={(e) => onConfigChange({ ...config, name: e.target.value })}
          placeholder={t("step2.playlistNamePlaceholder")}
          className="w-full rounded-lg border border-gray-600 bg-gray-800 px-4 py-3 text-white placeholder-gray-400 focus:border-[#1DB954] focus:outline-none focus:ring-1 focus:ring-[#1DB954]"
        />
      </div>

      <div>
        <label className="mb-2 block text-sm font-medium text-gray-300">
          {t("step2.duration")}
        </label>
        <div className="flex flex-wrap gap-2">
          {DURATION_OPTIONS_I18N.map((option) => (
            <button
              key={option.value}
              onClick={() =>
                onConfigChange({ ...config, durationMinutes: option.value })
              }
              className={`rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
                config.durationMinutes === option.value
                  ? "bg-[#1DB954] text-white"
                  : "bg-gray-700 text-gray-300 hover:bg-gray-600"
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label
          htmlFor="tracks-per-artist"
          className="mb-2 block text-sm font-medium text-gray-300"
        >
          {t("step2.tracksPerArtist", { count: config.tracksPerArtist })}
        </label>
        <input
          id="tracks-per-artist"
          type="range"
          min={1}
          max={10}
          value={config.tracksPerArtist}
          onChange={(e) =>
            onConfigChange({
              ...config,
              tracksPerArtist: parseInt(e.target.value, 10),
            })
          }
          className="w-full accent-[#1DB954]"
        />
        <div className="flex justify-between text-xs text-gray-500">
          <span>1</span>
          <span>5</span>
          <span>10</span>
        </div>
      </div>
    </div>
  );
}
