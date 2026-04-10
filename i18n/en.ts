const en = {
  // Metadata
  "app.title": "Spotify Playlist Generator",
  "app.description":
    "Search artists, pick your favorites, and generate playlists directly on your Spotify account.",

  // Home page
  "home.heading": "Spotify Playlist Generator",
  "home.subtitle":
    "Search for your favorite artists, pick their top tracks, and create a custom playlist directly on your Spotify account.",
  "home.login": "Login with Spotify",

  // Steps
  "steps.artists": "Artists",
  "steps.configure": "Configure",
  "steps.preview": "Preview",
  "steps.create": "Create",

  // Create page
  "create.heading": "Build Your Playlist",
  "create.subtitle": "Follow the steps to create your perfect playlist",

  // Step 1
  "step1.title": "Search & Select Artists",
  "step1.next": "Next: Configure",

  // Step 2
  "step2.title": "Configure Your Playlist",
  "step2.back": "Back",
  "step2.next": "Next: Preview",
  "step2.playlistName": "Playlist Name",
  "step2.playlistNamePlaceholder": "Enter a name or leave for auto-generated",
  "step2.duration": "Desired Duration",
  "step2.tracksPerArtist": "Top Tracks per Artist: {count}",

  // Step 3
  "step3.title": "Preview Tracks",
  "step3.back": "Back",
  "step3.next": "Next: Create",

  // Step 4
  "step4.title": "Create Playlist",
  "step4.confirm": 'Ready to create "{name}" with {count} tracks?',
  "step4.confirmFallback":
    'Ready to create "your playlist" with {count} tracks?',
  "step4.creating": "Creating...",
  "step4.createButton": "Create Playlist on Spotify",
  "step4.success": "Playlist created successfully!",
  "step4.openSpotify": "Open in Spotify",
  "step4.createAnother": "Create another playlist",
  "step4.backToPreview": "Back to preview",

  // Artist search
  "search.placeholder": "Search for artists...",
  "search.ariaLabel": "Search artists",
  "search.noResults": 'No artists found for "{query}"',
  "search.error": "Failed to search artists. Please try again.",

  // Selected artists
  "selected.title": "Selected Artists ({count})",
  "selected.remove": "Remove {name}",

  // Artist card
  "artist.noGenres": "No genres",

  // Track list
  "tracks.summary": "{count} tracks · {duration}",
  "tracks.empty":
    "No tracks loaded yet. Go back and select artists to see their top tracks.",
  "tracks.remove": "Remove {name}",

  // Toast messages
  "toast.playlistCreated": "Playlist created successfully!",
  "toast.tracksFailed": "Failed to load tracks. Please try again.",
  "toast.createFailed": "Failed to create playlist. Please try again.",

  // Playlist name generation
  "playlist.defaultName": "My Playlist Mix",

  // Duration options
  "duration.15min": "15 min",
  "duration.30min": "30 min",
  "duration.1h": "1h",
  "duration.1h30": "1h30",
  "duration.2h": "2h",

  // Language switcher
  "language.label": "Language",
  "language.en": "English",
  "language.ptBR": "Português",
} as const;

export type TranslationKey = keyof typeof en;
export default en;
