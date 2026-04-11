const en = {
  // Metadata
  "app.title": "Spotify Playlist Generator",
  "app.description":
    "Search artists, pick your favorites, and generate playlists directly on your Spotify account.",

  // Home page
  "home.heading": "Spotify Playlist Generator",
  "home.subtitle":
    "Search for your favorite artists and create a custom playlist directly on your Spotify account.",
  "home.login": "Login with Spotify",

  // Steps
  "steps.select": "Select",
  "steps.preview": "Preview & Create",

  // Create page
  "create.heading": "Generate your playlist on Spotify",
  "create.subtitle": "Select artists and create your playlist",

  // Step 1
  "step1.title": "Search and select artists",
  "step1.next": "Next",
  "step1.playlistName": "Playlist Name",
  "step1.playlistNamePlaceholder": "Enter a name or leave for auto-generated",
  "step1.duration": "Duration",

  // Step 2
  "step2.title": "Preview & Create",
  "step2.back": "Back",
  "step2.createButton": "Create Playlist",
  "step2.creating": "Creating...",
  "step2.success": "Playlist created successfully!",
  "step2.openSpotify": "Open in Spotify",
  "step2.createAnother": "Create another playlist",

  // Artist search
  "search.placeholder": "Search for artists...",
  "search.ariaLabel": "Search artists",
  "search.noResults": 'No artists found for "{query}"',
  "search.ok": "OK",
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

  // Logout
  "logout": "Log out",

  // Language switcher
  "language.label": "Language",
  "language.en": "English",
  "language.ptBR": "Português",
} as const;

export type TranslationKey = keyof typeof en;
export default en;
