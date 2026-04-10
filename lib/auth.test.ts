/**
 * Tests for auth.ts
 * Note: auth.ts uses next/headers (cookies()) which is server-only.
 * We mock the cookies module for testing token exchange and refresh logic.
 */

import { exchangeCodeForTokens, refreshAccessToken } from "./auth";

// Mock next/headers — these functions use cookies() internally
jest.mock("next/headers", () => ({
  cookies: jest.fn(() => ({
    get: jest.fn(),
    set: jest.fn(),
    delete: jest.fn(),
  })),
}));

const mockFetch = jest.fn();
global.fetch = mockFetch;

beforeEach(() => {
  mockFetch.mockReset();
  process.env.SPOTIFY_CLIENT_ID = "test-client-id";
  process.env.NEXT_PUBLIC_REDIRECT_URI = "http://localhost:3000/api/auth/callback";
});

describe("exchangeCodeForTokens", () => {
  it("exchanges code for tokens successfully", async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: () =>
        Promise.resolve({
          access_token: "access123",
          refresh_token: "refresh123",
          expires_in: 3600,
        }),
    });

    const result = await exchangeCodeForTokens("auth-code", "verifier123");

    expect(result).toEqual({
      accessToken: "access123",
      refreshToken: "refresh123",
      expiresIn: 3600,
    });

    expect(mockFetch).toHaveBeenCalledWith(
      "https://accounts.spotify.com/api/token",
      expect.objectContaining({
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
      })
    );
  });

  it("throws on failed token exchange", async () => {
    mockFetch.mockResolvedValueOnce({
      ok: false,
      text: () => Promise.resolve("Invalid grant"),
    });

    await expect(
      exchangeCodeForTokens("bad-code", "verifier")
    ).rejects.toThrow("Token exchange failed");
  });
});

describe("refreshAccessToken", () => {
  it("refreshes token successfully", async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: () =>
        Promise.resolve({
          access_token: "new-access",
          refresh_token: "new-refresh",
          expires_in: 3600,
        }),
    });

    const result = await refreshAccessToken("old-refresh");

    expect(result).toEqual({
      accessToken: "new-access",
      refreshToken: "new-refresh",
      expiresIn: 3600,
    });
  });

  it("keeps old refresh token if none returned", async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: () =>
        Promise.resolve({
          access_token: "new-access",
          expires_in: 3600,
        }),
    });

    const result = await refreshAccessToken("old-refresh");
    expect(result.refreshToken).toBe("old-refresh");
  });

  it("throws on failed refresh", async () => {
    mockFetch.mockResolvedValueOnce({
      ok: false,
      text: () => Promise.resolve("Invalid refresh token"),
    });

    await expect(refreshAccessToken("bad-token")).rejects.toThrow(
      "Token refresh failed"
    );
  });
});
