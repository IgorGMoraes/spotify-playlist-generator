import { NextRequest, NextResponse } from "next/server";
import { getValidAccessToken } from "@/lib/auth";
import {
  getCurrentUser,
  createPlaylist,
  addTracksToPlaylist,
} from "@/lib/spotify";

export async function POST(request: NextRequest) {
  const accessToken = await getValidAccessToken();
  if (!accessToken) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { name, trackUris } = body as {
      name: string;
      trackUris: string[];
    };

    if (!name || !trackUris || trackUris.length === 0) {
      return NextResponse.json(
        { error: "Name and trackUris are required" },
        { status: 400 }
      );
    }

    const user = await getCurrentUser(accessToken);
    const playlist = await createPlaylist(user.id, name, accessToken);
    await addTracksToPlaylist(playlist.id, trackUris, accessToken);

    console.log(`[PLAYLIST] ${user.display_name} (${user.email}) created "${name}" with ${trackUris.length} tracks at ${new Date().toISOString()}`);

    return NextResponse.json({
      playlistId: playlist.id,
      playlistUrl: playlist.external_urls.spotify,
    });
  } catch {
    return NextResponse.json(
      { error: "Failed to create playlist" },
      { status: 500 }
    );
  }
}
