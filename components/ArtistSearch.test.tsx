import { screen, fireEvent, waitFor } from "@testing-library/react";
import { renderWithLanguage } from "@/test-utils";
import ArtistSearch from "./ArtistSearch";
import { SpotifyArtist } from "@/types/spotify";

const mockFetch = jest.fn();
global.fetch = mockFetch;

const mockArtist: SpotifyArtist = {
  id: "1",
  name: "Radiohead",
  genres: ["alternative rock"],
  images: [{ url: "https://example.com/img.jpg", height: 300, width: 300 }],
  popularity: 80,
  external_urls: { spotify: "https://open.spotify.com/artist/1" },
};

beforeEach(() => {
  mockFetch.mockReset();
  jest.useFakeTimers();
});

afterEach(() => {
  jest.useRealTimers();
});

describe("ArtistSearch", () => {
  it("renders search input", () => {
    renderWithLanguage(
      <ArtistSearch selectedArtists={[]} onArtistsChange={() => {}} />
    );

    expect(screen.getByLabelText("Search artists")).toBeInTheDocument();
  });

  it("calls API after debounce", async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: () =>
        Promise.resolve({ artists: { items: [mockArtist], total: 1 } }),
    });

    renderWithLanguage(
      <ArtistSearch selectedArtists={[]} onArtistsChange={() => {}} />
    );

    fireEvent.change(screen.getByLabelText("Search artists"), {
      target: { value: "radiohead" },
    });

    // Advance past debounce
    jest.advanceTimersByTime(300);

    await waitFor(() => {
      expect(mockFetch).toHaveBeenCalledWith(
        expect.stringContaining("/api/spotify/search?q=radiohead")
      );
    });
  });

  it("does not search for short queries", () => {
    renderWithLanguage(
      <ArtistSearch selectedArtists={[]} onArtistsChange={() => {}} />
    );

    fireEvent.change(screen.getByLabelText("Search artists"), {
      target: { value: "r" },
    });

    jest.advanceTimersByTime(300);
    expect(mockFetch).not.toHaveBeenCalled();
  });

  it("displays error on failed search", async () => {
    mockFetch.mockResolvedValueOnce({ ok: false, status: 500 });

    renderWithLanguage(
      <ArtistSearch selectedArtists={[]} onArtistsChange={() => {}} />
    );

    fireEvent.change(screen.getByLabelText("Search artists"), {
      target: { value: "test query" },
    });

    jest.advanceTimersByTime(300);

    await waitFor(() => {
      expect(
        screen.getByText("Failed to search artists. Please try again.")
      ).toBeInTheDocument();
    });
  });

  it("calls onArtistsChange when selecting an artist", async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: () =>
        Promise.resolve({ artists: { items: [mockArtist], total: 1 } }),
    });

    const onArtistsChange = jest.fn();
    renderWithLanguage(
      <ArtistSearch
        selectedArtists={[]}
        onArtistsChange={onArtistsChange}
      />
    );

    fireEvent.change(screen.getByLabelText("Search artists"), {
      target: { value: "radiohead" },
    });

    jest.advanceTimersByTime(300);

    await waitFor(() => {
      expect(screen.getByText("Radiohead")).toBeInTheDocument();
    });

    fireEvent.click(screen.getByTestId("artist-card"));
    expect(onArtistsChange).toHaveBeenCalledWith([mockArtist]);
  });
});
