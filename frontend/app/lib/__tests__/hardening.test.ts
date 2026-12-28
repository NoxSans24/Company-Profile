import { afterEach, describe, expect, it, vi } from "vitest";
import {
  adminDeleteProperty,
  clearAdminSession,
  getAdminToken,
  saveAdminSession,
} from "../admin-api";
import {
  fetchArticles,
  fetchProperties,
  fetchPropertyBySlug,
} from "../wp-api";

function fakeStorage() {
  const data = new Map<string, string>();
  return {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => {
      data.set(key, value);
    },
    removeItem: (key: string) => {
      data.delete(key);
    },
  };
}

describe("Production fallbacks", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("returns an empty catalog/article list when WordPress is configured and empty", async () => {
    vi.stubEnv("WP_API_URL", "http://wp.test");
    vi.stubEnv("DEMO_SNAPSHOT", "");
    vi.stubEnv("VITE_DEMO_SNAPSHOT", "");
    const fetchMock = vi.fn().mockImplementation(async (url: string) => {
      if (url.includes("/articles")) {
        return new Response(
          JSON.stringify({ items: [], total: 0, page: 1, totalPages: 1 }),
          { status: 200, headers: { "content-type": "application/json" } }
        );
      }
      return new Response(
        JSON.stringify({
          items: [],
          total: 0,
          page: 1,
          totalPages: 1,
          availableFilters: {
            locations: [],
            types: [],
            hasLandArea: false,
            hasBuildingArea: false,
            hasBedrooms: false,
          },
        }),
        { status: 200, headers: { "content-type": "application/json" } }
      );
    });
    vi.stubGlobal("fetch", fetchMock);

    const props = await fetchProperties({});
    expect(props.data?.items).toEqual([]);
    expect(props.data?.isDummy).toBeUndefined();

    const articles = await fetchArticles();
    expect(articles.items).toEqual([]);
    expect(articles.isSample).toBe(false);
  });

  it("does not serve dummy detail data for unknown slugs in production", async () => {
    vi.stubEnv("WP_API_URL", "http://wp.test");
    vi.stubEnv("DEMO_SNAPSHOT", "");
    vi.stubEnv("VITE_DEMO_SNAPSHOT", "");
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        new Response(JSON.stringify({ error: "Properti tidak ditemukan." }), {
          status: 404,
          headers: { "content-type": "application/json" },
        })
      )
    );

    const res = await fetchPropertyBySlug("properti-yang-tidak-ada");
    expect(res.data).toBeNull();
    expect(res.error).toContain("tidak ditemukan");
  });
});

describe("Admin session storage and error handling", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("stores the token in sessionStorage only and keeps session on 403", async () => {
    const sessionStorage = fakeStorage();
    const localStorage = fakeStorage();
    vi.stubGlobal("window", { sessionStorage, localStorage });
    saveAdminSession("tok-123", {
      id: 1,
      name: "Admin",
      email: "admin@example.test",
    });
    expect(sessionStorage.getItem("ask_admin_token")).toBe("tok-123");
    expect(localStorage.getItem("ask_admin_token")).toBeNull();

    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        new Response(JSON.stringify({ error: "Akses ditolak." }), {
          status: 403,
          headers: { "content-type": "application/json" },
        })
      )
    );
    const res = await adminDeleteProperty(1);
    expect(res.status).toBe(403);
    expect(getAdminToken()).toBe("tok-123");

    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        new Response(JSON.stringify({ error: "Sesi berakhir." }), {
          status: 401,
          headers: { "content-type": "application/json" },
        })
      )
    );
    await adminDeleteProperty(1);
    expect(getAdminToken()).toBeNull();
    clearAdminSession();
  });
});
