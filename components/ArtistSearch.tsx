"use client";

import { useState, useEffect, useCallback } from "react";
import { SpotifyArtist, SpotifySearchResponse } from "@/types/spotify";
import ArtistCard from "./ArtistCard";
import SelectedArtists from "./SelectedArtists";
import { useLanguage } from "@/context/LanguageContext";

interface ArtistSearchProps {
  selectedArtists: SpotifyArtist[];
  onArtistsChange: (artists: SpotifyArtist[]) => void;
}

export default function ArtistSearch({
  selectedArtists,
  onArtistsChange,
}: ArtistSearchProps) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SpotifyArtist[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { t } = useLanguage();

  const searchArtists = useCallback(async (searchQuery: string) => {
    if (searchQuery.trim().length < 2) {
      setResults([]);
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch(
        `/api/spotify/search?q=${encodeURIComponent(searchQuery)}`
      );

      if (!response.ok) {
        throw new Error("Search failed");
      }

      const data: SpotifySearchResponse = await response.json();
      setResults(data.artists.items);
    } catch {
      setError(t("search.error"));
      setResults([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (query.trim()) {
        searchArtists(query);
      } else {
        setResults([]);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [query, searchArtists]);

  const toggleArtist = (artist: SpotifyArtist) => {
    const isSelected = selectedArtists.some((a) => a.id === artist.id);
    if (isSelected) {
      onArtistsChange(selectedArtists.filter((a) => a.id !== artist.id));
    } else {
      onArtistsChange([...selectedArtists, artist]);
    }
  };

  const removeArtist = (artistId: string) => {
    onArtistsChange(selectedArtists.filter((a) => a.id !== artistId));
  };

  return (
    <div>
      <div className="relative">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t("search.placeholder")}
          className="w-full rounded-lg border border-gray-600 bg-gray-800 px-4 py-3 pl-10 text-white placeholder-gray-400 focus:border-[#1DB954] focus:outline-none focus:ring-1 focus:ring-[#1DB954]"
          aria-label={t("search.ariaLabel")}
        />
        <svg
          className="absolute left-3 top-3.5 h-5 w-5 text-gray-400"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
          />
        </svg>
      </div>

      <SelectedArtists artists={selectedArtists} onRemove={removeArtist} />

      {error && (
        <div className="mt-4 rounded-lg bg-red-900/30 p-3 text-sm text-red-400">
          {error}
        </div>
      )}

      {isLoading && (
        <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="flex animate-pulse items-center gap-3 rounded-lg border border-gray-700 bg-gray-900 p-3"
            >
              <div className="h-12 w-12 rounded-full bg-gray-700" />
              <div className="flex-1 space-y-2">
                <div className="h-4 w-3/4 rounded bg-gray-700" />
                <div className="h-3 w-1/2 rounded bg-gray-700" />
              </div>
            </div>
          ))}
        </div>
      )}

      {!isLoading && results.length > 0 && (
        <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
          {results.map((artist) => (
            <ArtistCard
              key={artist.id}
              artist={artist}
              isSelected={selectedArtists.some((a) => a.id === artist.id)}
              onToggle={toggleArtist}
            />
          ))}
        </div>
      )}

      {!isLoading && query.length >= 2 && results.length === 0 && !error && (
        <p className="mt-4 text-center text-gray-400">
          {t("search.noResults", { query })}
        </p>
      )}
    </div>
  );
}
