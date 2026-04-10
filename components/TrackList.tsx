"use client";

import { SpotifyTrack } from "@/types/spotify";
import { formatTotalDuration } from "@/lib/utils";
import TrackPreview from "./TrackPreview";
import { useLanguage } from "@/context/LanguageContext";

interface TrackListProps {
  tracks: SpotifyTrack[];
  onRemoveTrack: (trackId: string) => void;
}

export default function TrackList({ tracks, onRemoveTrack }: TrackListProps) {
  const { t } = useLanguage();
  const totalDurationMs = tracks.reduce((sum, t) => sum + t.duration_ms, 0);

  if (tracks.length === 0) {
    return (
      <div className="rounded-lg border border-gray-700 bg-gray-900 p-8 text-center text-gray-400">
        {t("tracks.empty")}
      </div>
    );
  }

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <p className="text-sm text-gray-300">
          {t("tracks.summary", { count: tracks.length, duration: formatTotalDuration(totalDurationMs) })}
        </p>
      </div>
      <div className="space-y-2" data-testid="track-list">
        {tracks.map((track, index) => (
          <TrackPreview
            key={track.id}
            track={track}
            index={index}
            onRemove={onRemoveTrack}
          />
        ))}
      </div>
    </div>
  );
}
