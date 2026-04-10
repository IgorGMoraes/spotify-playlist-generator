"use client";

import { SpotifyArtist } from "@/types/spotify";
import { useLanguage } from "@/context/LanguageContext";

interface SelectedArtistsProps {
  artists: SpotifyArtist[];
  onRemove: (artistId: string) => void;
}

export default function SelectedArtists({
  artists,
  onRemove,
}: SelectedArtistsProps) {
  if (artists.length === 0) return null;

  return <SelectedArtistsInner artists={artists} onRemove={onRemove} />;
}

function SelectedArtistsInner({
  artists,
  onRemove,
}: SelectedArtistsProps) {
  const { t } = useLanguage();

  return (
    <div className="mt-4">
      <h3 className="mb-2 text-sm font-medium text-gray-300">
        {t("selected.title", { count: artists.length })}
      </h3>
      <div className="flex flex-wrap gap-2">
        {artists.map((artist) => (
          <div
            key={artist.id}
            className="flex items-center gap-2 rounded-full bg-[#1DB954]/20 px-3 py-1.5 text-sm text-[#1DB954]"
          >
            <span>{artist.name}</span>
            <button
              onClick={() => onRemove(artist.id)}
              className="rounded-full p-0.5 hover:bg-[#1DB954]/30"
              aria-label={t("selected.remove", { name: artist.name })}
            >
              <svg className="h-3.5 w-3.5" fill="currentColor" viewBox="0 0 20 20">
                <path
                  fillRule="evenodd"
                  d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                  clipRule="evenodd"
                />
              </svg>
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
