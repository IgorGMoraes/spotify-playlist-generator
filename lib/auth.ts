import { cookies } from "next/headers";

const TOKEN_COOKIE = "spotify_access_token";
const REFRESH_COOKIE = "spotify_refresh_token";
const EXPIRY_COOKIE = "spotify_token_expiry";

interface TokenData {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}

/**
 * Store tokens in httpOnly cookies
 */
export async function setTokenCookies(tokenData: TokenData): Promise<void> {
  const cookieStore = await cookies();
  const expiryTime = Date.now() + tokenData.expiresIn * 1000;

  cookieStore.set(TOKEN_COOKIE, tokenData.accessToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: tokenData.expiresIn,
  });

  cookieStore.set(REFRESH_COOKIE, tokenData.refreshToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30, // 30 days
  });

  cookieStore.set(EXPIRY_COOKIE, expiryTime.toString(), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
}

/**
 * Get current access token from cookies
 */
export async function getAccessToken(): Promise<string | null> {
  const cookieStore = await cookies();
  return cookieStore.get(TOKEN_COOKIE)?.value ?? null;
}

/**
 * Get refresh token from cookies
 */
export async function getRefreshToken(): Promise<string | null> {
  const cookieStore = await cookies();
  return cookieStore.get(REFRESH_COOKIE)?.value ?? null;
}

/**
 * Check if the token is expired
 */
export async function isTokenExpired(): Promise<boolean> {
  const cookieStore = await cookies();
  const expiry = cookieStore.get(EXPIRY_COOKIE)?.value;
  if (!expiry) return true;
  return Date.now() >= parseInt(expiry, 10);
}

/**
 * Clear all auth cookies
 */
export async function clearTokenCookies(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(TOKEN_COOKIE);
  cookieStore.delete(REFRESH_COOKIE);
  cookieStore.delete(EXPIRY_COOKIE);
}

/**
 * Exchange authorization code for tokens
 */
export async function exchangeCodeForTokens(
  code: string,
  codeVerifier: string
): Promise<TokenData> {
  const response = await fetch("https://accounts.spotify.com/api/token", {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams({
      grant_type: "authorization_code",
      code,
      redirect_uri: process.env.NEXT_PUBLIC_REDIRECT_URI!,
      client_id: process.env.SPOTIFY_CLIENT_ID!,
      code_verifier: codeVerifier,
    }),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Token exchange failed: ${error}`);
  }

  const data = await response.json();
  return {
    accessToken: data.access_token,
    refreshToken: data.refresh_token,
    expiresIn: data.expires_in,
  };
}

/**
 * Refresh the access token
 */
export async function refreshAccessToken(
  refreshToken: string
): Promise<TokenData> {
  const response = await fetch("https://accounts.spotify.com/api/token", {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams({
      grant_type: "refresh_token",
      refresh_token: refreshToken,
      client_id: process.env.SPOTIFY_CLIENT_ID!,
    }),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Token refresh failed: ${error}`);
  }

  const data = await response.json();
  return {
    accessToken: data.access_token,
    refreshToken: data.refresh_token ?? refreshToken,
    expiresIn: data.expires_in,
  };
}

/**
 * Get a valid access token, refreshing if needed (server-side only)
 */
export async function getValidAccessToken(): Promise<string | null> {
  const expired = await isTokenExpired();
  if (!expired) {
    return getAccessToken();
  }

  const refresh = await getRefreshToken();
  if (!refresh) return null;

  try {
    const tokenData = await refreshAccessToken(refresh);
    await setTokenCookies(tokenData);
    return tokenData.accessToken;
  } catch {
    await clearTokenCookies();
    return null;
  }
}
