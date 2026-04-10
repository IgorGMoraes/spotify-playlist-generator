import { NextRequest, NextResponse } from "next/server";
import { getValidAccessToken } from "@/lib/auth";
import { getArtistAlbumTracks } from "@/lib/spotify";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ artistId: string }> }
) {
  const { artistId } = await params;

  const accessToken = await getValidAccessToken();
  if (!accessToken) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const tracks = await getArtistAlbumTracks(artistId, accessToken);
    return NextResponse.json({ tracks });
  } catch {
    return NextResponse.json(
      { error: "Failed to get album tracks" },
      { status: 500 }
    );
  }
}
