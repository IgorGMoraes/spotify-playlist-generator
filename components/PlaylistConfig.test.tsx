import { screen, fireEvent } from "@testing-library/react";
import { renderWithLanguage } from "@/test-utils";
import PlaylistConfig from "./PlaylistConfig";
import { PlaylistConfig as PlaylistConfigType } from "@/types/spotify";
import { SpotifyArtist } from "@/types/spotify";

const mockArtist: SpotifyArtist = {
  id: "1",
  name: "Radiohead",
  genres: ["alternative rock"],
  images: [],
  popularity: 80,
  external_urls: { spotify: "" },
};

const defaultConfig: PlaylistConfigType = {
  name: "",
  durationMinutes: 60,
  tracksPerArtist: 5,
};

describe("PlaylistConfig", () => {
  it("renders all configuration options", () => {
    renderWithLanguage(
      <PlaylistConfig
        config={defaultConfig}
        onConfigChange={() => {}}
        selectedArtists={[mockArtist]}
      />
    );

    expect(screen.getByLabelText("Playlist Name")).toBeInTheDocument();
    expect(screen.getByText("Desired Duration")).toBeInTheDocument();
    expect(screen.getByText(/Top Tracks per Artist/)).toBeInTheDocument();
  });

  it("shows duration options", () => {
    renderWithLanguage(
      <PlaylistConfig
        config={defaultConfig}
        onConfigChange={() => {}}
        selectedArtists={[mockArtist]}
      />
    );

    expect(screen.getByText("15 min")).toBeInTheDocument();
    expect(screen.getByText("30 min")).toBeInTheDocument();
    expect(screen.getByText("1h")).toBeInTheDocument();
    expect(screen.getByText("1h30")).toBeInTheDocument();
    expect(screen.getByText("2h")).toBeInTheDocument();
  });

  it("calls onConfigChange when name changes", () => {
    const onConfigChange = jest.fn();
    renderWithLanguage(
      <PlaylistConfig
        config={defaultConfig}
        onConfigChange={onConfigChange}
        selectedArtists={[mockArtist]}
      />
    );

    fireEvent.change(screen.getByLabelText("Playlist Name"), {
      target: { value: "My New Playlist" },
    });

    expect(onConfigChange).toHaveBeenCalledWith(
      expect.objectContaining({ name: "My New Playlist" })
    );
  });

  it("calls onConfigChange when duration is selected", () => {
    const onConfigChange = jest.fn();
    renderWithLanguage(
      <PlaylistConfig
        config={defaultConfig}
        onConfigChange={onConfigChange}
        selectedArtists={[mockArtist]}
      />
    );

    fireEvent.click(screen.getByText("30 min"));
    expect(onConfigChange).toHaveBeenCalledWith(
      expect.objectContaining({ durationMinutes: 30 })
    );
  });

  it("calls onConfigChange when tracks per artist slider changes", () => {
    const onConfigChange = jest.fn();
    renderWithLanguage(
      <PlaylistConfig
        config={defaultConfig}
        onConfigChange={onConfigChange}
        selectedArtists={[mockArtist]}
      />
    );

    fireEvent.change(screen.getByLabelText(/Top Tracks per Artist/), {
      target: { value: "8" },
    });

    expect(onConfigChange).toHaveBeenCalledWith(
      expect.objectContaining({ tracksPerArtist: 8 })
    );
  });
});
