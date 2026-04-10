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
  durationMinutes: 120,
};

describe("PlaylistConfig", () => {
  it("renders playlist name and duration selects", () => {
    renderWithLanguage(
      <PlaylistConfig
        config={defaultConfig}
        onConfigChange={() => {}}
        selectedArtists={[mockArtist]}
      />
    );

    expect(screen.getByLabelText("Playlist Name")).toBeInTheDocument();
    expect(screen.getByLabelText("Hours")).toBeInTheDocument();
    expect(screen.getByLabelText("Minutes")).toBeInTheDocument();
  });

  it("displays selected hours and minutes from durationMinutes", () => {
    renderWithLanguage(
      <PlaylistConfig
        config={{ name: "", durationMinutes: 90 }}
        onConfigChange={() => {}}
        selectedArtists={[mockArtist]}
      />
    );

    expect(screen.getByLabelText("Hours")).toHaveValue("1");
    expect(screen.getByLabelText("Minutes")).toHaveValue("30");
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

  it("calls onConfigChange when hours changes", () => {
    const onConfigChange = jest.fn();
    renderWithLanguage(
      <PlaylistConfig
        config={defaultConfig}
        onConfigChange={onConfigChange}
        selectedArtists={[mockArtist]}
      />
    );

    fireEvent.change(screen.getByLabelText("Hours"), {
      target: { value: "2" },
    });

    expect(onConfigChange).toHaveBeenCalledWith(
      expect.objectContaining({ durationMinutes: 120 })
    );
  });

  it("calls onConfigChange when minutes changes", () => {
    const onConfigChange = jest.fn();
    renderWithLanguage(
      <PlaylistConfig
        config={defaultConfig}
        onConfigChange={onConfigChange}
        selectedArtists={[mockArtist]}
      />
    );

    fireEvent.change(screen.getByLabelText("Minutes"), {
      target: { value: "30" },
    });

    expect(onConfigChange).toHaveBeenCalledWith(
      expect.objectContaining({ durationMinutes: 150 })
    );
  });
});
