import { NextRequest, NextResponse } from "next/server";
import { getValidAccessToken } from "@/lib/auth";
import { getArtistTopTracks, getCurrentUser } from "@/lib/spotify";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ artistId: string }> }
) {
  const { artistId } = await params;

  const accessToken = await getValidAccessToken();
  if (!accessToken) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    // Log user info when this is the first artist request (log=1)
    if (request.nextUrl.searchParams.get("log") === "1") {
      const artists = request.nextUrl.searchParams.get("artists") || "";
      const duration = request.nextUrl.searchParams.get("duration") || "";
      try {
        const user = await getCurrentUser(accessToken);
        console.log(
          `[GENERATE] ${user.display_name} (${user.email}) previewing playlist: artists=[${artists}], duration=${duration}min at ${new Date().toISOString()}`
        );
      } catch {}
    }

    const data = await getArtistTopTracks(artistId, accessToken);
    return NextResponse.json(data);
  } catch {
    return NextResponse.json(
      { error: "Failed to get top tracks" },
      { status: 500 }
    );
  }
}
