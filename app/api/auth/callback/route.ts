import { NextRequest } from "next/server";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { exchangeCodeForTokens } from "@/lib/auth";
import { getCurrentUser } from "@/lib/spotify";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const code = searchParams.get("code");
  const state = searchParams.get("state");
  const error = searchParams.get("error");

  if (error) {
    redirect(`/?error=${encodeURIComponent(error)}`);
  }

  if (!code || !state) {
    redirect("/?error=missing_params");
  }

  const storedState = request.cookies.get("spotify_auth_state")?.value;
  const codeVerifier = request.cookies.get("spotify_code_verifier")?.value;

  if (state !== storedState) {
    redirect("/?error=state_mismatch");
  }

  if (!codeVerifier) {
    redirect("/?error=missing_verifier");
  }

  try {
    const tokenData = await exchangeCodeForTokens(code, codeVerifier);

    const secureCookie = process.env.NODE_ENV === "production";
    const expiryTime = Date.now() + tokenData.expiresIn * 1000;

    const cookieStore = await cookies();

    cookieStore.set("spotify_access_token", tokenData.accessToken, {
      httpOnly: true,
      secure: secureCookie,
      sameSite: "lax",
      path: "/",
      maxAge: tokenData.expiresIn,
    });
    cookieStore.set("spotify_refresh_token", tokenData.refreshToken, {
      httpOnly: true,
      secure: secureCookie,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 30,
    });
    cookieStore.set("spotify_token_expiry", expiryTime.toString(), {
      httpOnly: true,
      secure: secureCookie,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 30,
    });

    // Clean up PKCE cookies
    cookieStore.delete("spotify_code_verifier");
    cookieStore.delete("spotify_auth_state");

    // Log login event
    try {
      const user = await getCurrentUser(tokenData.accessToken);
      console.log(`[LOGIN] ${user.display_name} (${user.email}) logged in at ${new Date().toISOString()}`);
    } catch {
      console.log(`[LOGIN] User logged in at ${new Date().toISOString()} (could not fetch profile)`);
    }

    redirect("/create");
  } catch {
    redirect("/?error=token_exchange_failed");
  }
}
