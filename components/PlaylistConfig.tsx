"use client";

import { PlaylistConfig as PlaylistConfigType } from "@/types/spotify";
import { SpotifyArtist } from "@/types/spotify";
import { generatePlaylistName } from "@/lib/utils";
import { useEffect, useRef } from "react";
import { useLanguage } from "@/context/LanguageContext";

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

  const hours = Math.floor(config.durationMinutes / 60);
  const minutes = config.durationMinutes % 60;

  const HOUR_OPTIONS = Array.from({ length: 9 }, (_, i) => i); // 0–8
  const MINUTE_OPTIONS = [0, 15, 30, 45];

  const updateDuration = (h: number, m: number) => {
    const total = h * 60 + m;
    onConfigChange({ ...config, durationMinutes: Math.max(15, total) });
  };

  const configRef = useRef(config);
  configRef.current = config;

  useEffect(() => {
    if (!configRef.current.name && selectedArtists.length > 0) {
      onConfigChange({
        ...configRef.current,
        name: generatePlaylistName(selectedArtists, t("playlist.defaultName")),
      });
    }
  }, [selectedArtists, onConfigChange, t]);

  return (
    <div className="space-y-6">
      <div>
        <label
          htmlFor="playlist-name"
          className="mb-2 block text-sm font-medium text-gray-300"
        >
          {t("step1.playlistName")}
        </label>
        <input
          id="playlist-name"
          type="text"
          value={config.name}
          onChange={(e) => onConfigChange({ ...config, name: e.target.value })}
          placeholder={t("step1.playlistNamePlaceholder")}
          className="w-full rounded-lg border border-gray-600 bg-gray-800 px-4 py-3 text-white placeholder-gray-400 focus:border-[#1DB954] focus:outline-none focus:ring-1 focus:ring-[#1DB954]"
        />
      </div>

      <div>
        <span className="mb-2 block text-sm font-medium text-gray-300">
          {t("step1.duration")}
        </span>
        <div className="flex items-center gap-2">
          <select
            id="duration-hours"
            value={hours}
            onChange={(e) => updateDuration(parseInt(e.target.value, 10), minutes)}
            className="rounded-lg border border-gray-600 bg-gray-800 px-3 py-3 text-white focus:border-[#1DB954] focus:outline-none focus:ring-1 focus:ring-[#1DB954]"
            aria-label="Hours"
          >
            {HOUR_OPTIONS.map((h) => (
              <option key={h} value={h}>
                {h}
              </option>
            ))}
          </select>
          <span className="text-sm text-gray-500">h</span>
          <span className="text-xl font-bold text-gray-500">:</span>
          <select
            id="duration-minutes"
            value={minutes}
            onChange={(e) => updateDuration(hours, parseInt(e.target.value, 10))}
            className="rounded-lg border border-gray-600 bg-gray-800 px-3 py-3 text-white focus:border-[#1DB954] focus:outline-none focus:ring-1 focus:ring-[#1DB954]"
            aria-label="Minutes"
          >
            {MINUTE_OPTIONS.map((m) => (
              <option key={m} value={m}>
                {m.toString().padStart(2, "0")}
              </option>
            ))}
          </select>
          <span className="text-sm text-gray-500">min</span>

        </div>
      </div>
    </div>
  );
}
