"use client";

import { SpotifyArtist } from "@/types/spotify";
import { useLanguage } from "@/context/LanguageContext";

interface ArtistCardProps {
  artist: SpotifyArtist;
  isSelected: boolean;
  onToggle: (artist: SpotifyArtist) => void;
}

export default function ArtistCard({
  artist,
  isSelected,
  onToggle,
}: ArtistCardProps) {
  const { t } = useLanguage();
  const imageUrl = artist.images[0]?.url;

  return (
    <button
      onClick={() => onToggle(artist)}
      className={`flex items-center gap-3 rounded-lg border p-3 text-left transition-all hover:bg-gray-800 ${
        isSelected
          ? "border-[#1DB954] bg-[#1DB954]/10"
          : "border-gray-700 bg-gray-900"
      }`}
      data-testid="artist-card"
    >
      <div className="h-12 w-12 flex-shrink-0 overflow-hidden rounded-full bg-gray-700">
        {imageUrl ? (
          <img
            src={imageUrl}
            alt={artist.name}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-gray-500">
            ♪
          </div>
        )}
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate font-medium text-white">{artist.name}</p>
        <p className="truncate text-sm text-gray-400">
          {artist.genres.slice(0, 2).join(", ") || t("artist.noGenres")}
        </p>
      </div>
      {isSelected && (
        <div className="flex-shrink-0 text-[#1DB954]">
          <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 20 20">
            <path
              fillRule="evenodd"
              d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
              clipRule="evenodd"
            />
          </svg>
        </div>
      )}
    </button>
  );
}
