"use client";

import { SpotifyTrack } from "@/types/spotify";
import { formatDuration } from "@/lib/utils";
import { useLanguage } from "@/context/LanguageContext";

interface TrackPreviewProps {
  track: SpotifyTrack;
  index: number;
  onRemove: (trackId: string) => void;
}

export default function TrackPreview({
  track,
  index,
  onRemove,
}: TrackPreviewProps) {
  const { t } = useLanguage();

  return (
    <div className="flex items-center gap-3 rounded-lg border border-gray-700 bg-gray-900 p-3 transition-colors hover:bg-gray-800">
      <span className="w-6 text-center text-sm text-gray-500">{index + 1}</span>
      <div className="h-10 w-10 flex-shrink-0 overflow-hidden rounded bg-gray-700">
        {track.album.images[0]?.url ? (
          <img
            src={track.album.images[0].url}
            alt={track.album.name}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-gray-500 text-xs">
            ♪
          </div>
        )}
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium text-white">{track.name}</p>
        <p className="truncate text-xs text-gray-400">
          {track.artists.map((a) => a.name).join(", ")}
        </p>
      </div>
      <span className="text-sm text-gray-400">
        {formatDuration(track.duration_ms)}
      </span>
      <button
        onClick={() => onRemove(track.id)}
        className="flex-shrink-0 rounded p-1 text-gray-500 hover:bg-gray-700 hover:text-red-400"
        aria-label={t("tracks.remove", { name: track.name })}
      >
        <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 20 20">
          <path
            fillRule="evenodd"
            d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
            clipRule="evenodd"
          />
        </svg>
      </button>
    </div>
  );
}
