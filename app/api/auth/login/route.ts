import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { generateRandomString, generateCodeChallenge } from "@/lib/utils";

export async function GET() {
  const codeVerifier = generateRandomString(64);
  const codeChallenge = await generateCodeChallenge(codeVerifier);
  const state = generateRandomString(16);

  const params = new URLSearchParams({
    response_type: "code",
    client_id: process.env.SPOTIFY_CLIENT_ID!,
    scope: "playlist-modify-public user-read-private user-read-email",
    redirect_uri: process.env.NEXT_PUBLIC_REDIRECT_URI!,
    state,
    code_challenge_method: "S256",
    code_challenge: codeChallenge,
    show_dialog: "true",
  });

  const cookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
    maxAge: 600,
  };

  const cookieStore = await cookies();
  cookieStore.set("spotify_code_verifier", codeVerifier, cookieOptions);
  cookieStore.set("spotify_auth_state", state, cookieOptions);

  redirect(`https://accounts.spotify.com/authorize?${params}`);
}
