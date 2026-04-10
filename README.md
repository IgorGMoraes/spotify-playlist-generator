# Spotify Playlist Generator

A Next.js application that lets you log into Spotify, search for artists, select their top tracks, and create custom playlists directly on your Spotify account.

## Features

- **Spotify OAuth2 with PKCE** — Secure login without exposing tokens on the client
- **Artist Search** — Debounced search with artist cards showing photo, name, and genres
- **Playlist Configuration** — Choose duration, tracks per artist, and auto-generated playlist names
- **Track Preview** — Round-robin track distribution with the ability to remove individual tracks
- **Playlist Creation** — Creates the playlist directly on your Spotify account

## Prerequisites

- Node.js 18.17 or higher
- npm 9+

## Setup

### 1. Create a Spotify App

1. Go to [Spotify Developer Dashboard](https://developer.spotify.com/dashboard)
2. Click **Create App**
3. Set a name and description
4. Add `http://localhost:3000/api/auth/callback` as a **Redirect URI**
5. Copy the **Client ID**

### 2. Configure Environment Variables

Copy `.env.local.example` to `.env.local` and fill in the values:

```bash
SPOTIFY_CLIENT_ID=your_client_id
SPOTIFY_CLIENT_SECRET=your_client_secret
NEXT_PUBLIC_REDIRECT_URI=http://localhost:3000/api/auth/callback
```

### 3. Install and Run

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### 4. Running Tests

```bash
# Run all tests
npm test

# Run tests with coverage report
npm run test:coverage
```

## Tech Stack

- **Framework:** Next.js 16 (App Router)
- **Language:** TypeScript (strict mode)
- **Styling:** Tailwind CSS
- **Testing:** Jest + React Testing Library
- **Auth:** Spotify OAuth2 Authorization Code Flow with PKCE

## Project Structure

```
app/                    # Next.js App Router pages and API routes
  api/
    auth/               # Login, callback, refresh, logout routes
    spotify/            # Search, top-tracks, playlist proxy routes
  create/               # Main playlist generator page
components/             # React components
context/                # Auth and Toast context providers
lib/                    # Utility functions and API helpers
types/                  # TypeScript type definitions
```
