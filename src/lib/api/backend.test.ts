// @vitest-environment node
import { afterEach, describe, expect, it, vi } from "vitest";
import { refreshTokens, resetRefreshCache } from "@/lib/api/backend";

const tokens = { accessToken: "at2", refreshToken: "rt2", expiresIn: 60 };

describe("refreshTokens (single-flight)", () => {
  afterEach(() => resetRefreshCache());

  it("shares one backend call between concurrent refreshes of the same token", async () => {
    const fetchMock = vi.fn(async () => {
      await new Promise((resolve) => setTimeout(resolve, 10));
      return Response.json({ data: tokens });
    });
    vi.stubGlobal("fetch", fetchMock);
    const results = await Promise.all(Array.from({ length: 5 }, () => refreshTokens("rt1")));
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(results.every((r) => r.accessToken === "at2")).toBe(true);
    // A late request with the old cookie, inside the grace window, reuses the result.
    await refreshTokens("rt1");
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("forgets failed refreshes so they are not cached", async () => {
    const fetchMock = vi.fn(async () => Response.json({ message: "no" }, { status: 401 }));
    vi.stubGlobal("fetch", fetchMock);
    await expect(refreshTokens("bad")).rejects.toMatchObject({ status: 401 });
    await expect(refreshTokens("bad")).rejects.toMatchObject({ status: 401 });
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });
});
