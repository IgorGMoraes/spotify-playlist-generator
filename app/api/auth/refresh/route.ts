import { NextResponse } from "next/server";
import {
  getRefreshToken,
  isTokenExpired,
  refreshAccessToken,
  setTokenCookies,
  getAccessToken,
} from "@/lib/auth";

export async function POST() {
  try {
    const expired = await isTokenExpired();
    console.log("[auth/refresh] token expired:", expired);

    if (!expired) {
      const token = await getAccessToken();
      console.log("[auth/refresh] existing access token present:", !!token);
      if (token) {
        return NextResponse.json({ authenticated: true });
      }
    }

    const refreshToken = await getRefreshToken();
    console.log("[auth/refresh] refresh token present:", !!refreshToken);
    if (!refreshToken) {
      return NextResponse.json({ authenticated: false }, { status: 401 });
    }

    const tokenData = await refreshAccessToken(refreshToken);
    console.log("[auth/refresh] token refreshed successfully");
    await setTokenCookies(tokenData);

    return NextResponse.json({ authenticated: true });
  } catch (error) {
    console.error("[auth/refresh] error:", error);
    return NextResponse.json({ authenticated: false }, { status: 401 });
  }
}
