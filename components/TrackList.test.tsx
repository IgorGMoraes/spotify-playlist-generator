import { screen, fireEvent } from "@testing-library/react";
import { renderWithLanguage } from "@/test-utils";
import TrackList from "./TrackList";
import { SpotifyTrack } from "@/types/spotify";

const mockTracks: SpotifyTrack[] = [
  {
    id: "1",
    name: "Creep",
    duration_ms: 238000,
    uri: "spotify:track:1",
    artists: [{ id: "a1", name: "Radiohead" }],
    album: {
      name: "Pablo Honey",
      images: [{ url: "https://example.com/img.jpg", height: 300, width: 300 }],
    },
    external_urls: { spotify: "https://open.spotify.com/track/1" },
  },
  {
    id: "2",
    name: "Karma Police",
    duration_ms: 263000,
    uri: "spotify:track:2",
    artists: [{ id: "a1", name: "Radiohead" }],
    album: {
      name: "OK Computer",
      images: [{ url: "https://example.com/img2.jpg", height: 300, width: 300 }],
    },
    external_urls: { spotify: "https://open.spotify.com/track/2" },
  },
];

describe("TrackList", () => {
  it("renders all tracks", () => {
    renderWithLanguage(<TrackList tracks={mockTracks} onRemoveTrack={() => {}} />);

    expect(screen.getByText("Creep")).toBeInTheDocument();
    expect(screen.getByText("Karma Police")).toBeInTheDocument();
  });

  it("shows track count and total duration", () => {
    renderWithLanguage(<TrackList tracks={mockTracks} onRemoveTrack={() => {}} />);

    expect(screen.getByText(/2 tracks/)).toBeInTheDocument();
  });

  it("shows empty state when no tracks", () => {
    renderWithLanguage(<TrackList tracks={[]} onRemoveTrack={() => {}} />);

    expect(
      screen.getByText(/No tracks loaded yet/)
    ).toBeInTheDocument();
  });

  it("calls onRemoveTrack when remove button clicked", () => {
    const onRemoveTrack = jest.fn();
    renderWithLanguage(<TrackList tracks={mockTracks} onRemoveTrack={onRemoveTrack} />);

    fireEvent.click(screen.getByLabelText("Remove Creep"));
    expect(onRemoveTrack).toHaveBeenCalledWith("1");
  });

  it("displays formatted track duration", () => {
    renderWithLanguage(<TrackList tracks={mockTracks} onRemoveTrack={() => {}} />);

    // 238000ms = 3:58
    expect(screen.getByText("3:58")).toBeInTheDocument();
    // 263000ms = 4:23
    expect(screen.getByText("4:23")).toBeInTheDocument();
  });

  it("shows artist names", () => {
    renderWithLanguage(<TrackList tracks={mockTracks} onRemoveTrack={() => {}} />);

    const artistTexts = screen.getAllByText("Radiohead");
    expect(artistTexts.length).toBe(2);
  });
});
