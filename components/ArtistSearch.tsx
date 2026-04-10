"use client";

import { useState, useEffect, useCallback, useRef } from "react";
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
  const [isOpen, setIsOpen] = useState(false);
  const { t } = useLanguage();
  const containerRef = useRef<HTMLDivElement>(null);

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
      setIsOpen(true);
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
        setIsOpen(false);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [query, searchArtists]);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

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

  const showDropdown = isOpen && (isLoading || results.length > 0 || (query.length >= 2 && results.length === 0 && !error));

  return (
    <div ref={containerRef}>
      <div className="relative">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => { if (results.length > 0 || isLoading) setIsOpen(true); }}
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

        {showDropdown && (
          <div className="absolute z-20 mt-1 w-full rounded-lg border border-gray-600 bg-gray-900 shadow-lg">
            <div className="max-h-72 overflow-y-auto">
              {isLoading && (
                <div className="grid grid-cols-1 gap-2 p-2 sm:grid-cols-2">
                  {Array.from({ length: 4 }).map((_, i) => (
                    <div
                      key={i}
                      className="flex animate-pulse items-center gap-3 rounded-lg p-2"
                    >
                      <div className="h-10 w-10 rounded-full bg-gray-700" />
                      <div className="flex-1 space-y-1.5">
                        <div className="h-3.5 w-3/4 rounded bg-gray-700" />
                        <div className="h-3 w-1/2 rounded bg-gray-700" />
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {!isLoading && results.length > 0 && (
                <div className="grid grid-cols-1 gap-1 p-2 sm:grid-cols-2">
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
                <p className="p-4 text-center text-sm text-gray-400">
                  {t("search.noResults", { query })}
                </p>
              )}
            </div>

            {!isLoading && results.length > 0 && (
              <div className="border-t border-gray-700 p-2">
                <button
                  onClick={() => setIsOpen(false)}
                  className="w-full rounded-full bg-[#1DB954] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#1ed760]"
                >
                  {t("search.ok")}
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {error && (
        <div className="mt-4 rounded-lg bg-red-900/30 p-3 text-sm text-red-400">
          {error}
        </div>
      )}

      <SelectedArtists artists={selectedArtists} onRemove={removeArtist} />
    </div>
  );
}
