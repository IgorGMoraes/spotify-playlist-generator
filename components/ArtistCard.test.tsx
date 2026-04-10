import { screen, fireEvent } from "@testing-library/react";
import { renderWithLanguage } from "@/test-utils";
import ArtistCard from "./ArtistCard";
import { SpotifyArtist } from "@/types/spotify";

const mockArtist: SpotifyArtist = {
  id: "1",
  name: "Radiohead",
  genres: ["alternative rock", "art rock"],
  images: [{ url: "https://example.com/img.jpg", height: 300, width: 300 }],
  popularity: 80,
  external_urls: { spotify: "https://open.spotify.com/artist/1" },
};

describe("ArtistCard", () => {
  it("renders artist name and genres", () => {
    renderWithLanguage(
      <ArtistCard artist={mockArtist} isSelected={false} onToggle={() => {}} />
    );

    expect(screen.getByText("Radiohead")).toBeInTheDocument();
    expect(
      screen.getByText("alternative rock, art rock")
    ).toBeInTheDocument();
  });

  it("shows checkmark when selected", () => {
    const { container } = renderWithLanguage(
      <ArtistCard artist={mockArtist} isSelected={true} onToggle={() => {}} />
    );

    const button = container.querySelector("[data-testid='artist-card']");
    expect(button?.className).toContain("border-[#1DB954]");
  });

  it("calls onToggle when clicked", () => {
    const onToggle = jest.fn();
    renderWithLanguage(
      <ArtistCard artist={mockArtist} isSelected={false} onToggle={onToggle} />
    );

    fireEvent.click(screen.getByTestId("artist-card"));
    expect(onToggle).toHaveBeenCalledWith(mockArtist);
  });

  it("renders placeholder when no image", () => {
    const noImgArtist = { ...mockArtist, images: [] };
    renderWithLanguage(
      <ArtistCard artist={noImgArtist} isSelected={false} onToggle={() => {}} />
    );

    expect(screen.getByText("♪")).toBeInTheDocument();
  });

  it("shows 'No genres' when genres are empty", () => {
    const noGenreArtist = { ...mockArtist, genres: [] };
    renderWithLanguage(
      <ArtistCard
        artist={noGenreArtist}
        isSelected={false}
        onToggle={() => {}}
      />
    );

    expect(screen.getByText("No genres")).toBeInTheDocument();
  });
});
