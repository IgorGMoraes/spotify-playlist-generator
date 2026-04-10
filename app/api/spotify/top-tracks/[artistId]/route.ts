import { NextRequest, NextResponse } from "next/server";
import { getValidAccessToken } from "@/lib/auth";
import { getArtistTopTracks } from "@/lib/spotify";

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
    const data = await getArtistTopTracks(artistId, accessToken);
    return NextResponse.json(data);
  } catch {
    return NextResponse.json(
      { error: "Failed to get top tracks" },
      { status: 500 }
    );
  }
}
