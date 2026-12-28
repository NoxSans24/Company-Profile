import { afterEach, describe, expect, it, vi } from "vitest";
import { forwardWpRequest } from "../../routes/api.wp.$";
import { fetchBusinessSettings, submitInquiry } from "../wp-api";

describe("WordPress API proxy", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("forwards method, auth, signed client IP, body, and query to WordPress", async () => {
    vi.stubEnv("WP_API_URL", "http://wp.test");
    vi.stubEnv("ASK_PROXY_SECRET", "shared-secret");
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ ok: true, message: "ok" }), {
        status: 201,
        headers: { "content-type": "application/json" },
      })
    );
    vi.stubGlobal("fetch", fetchMock);

    const response = await forwardWpRequest(
      new Request("https://ask.test/api/wp/inquiries?x=1", {
        method: "POST",
        headers: {
          authorization: "Bearer abc",
          "content-type": "application/json",
          "x-forwarded-for": "203.0.113.9, 198.51.100.7",
        },
        body: '{"nama":"A"}',
      }),
      "inquiries"
    );

    expect(response.status).toBe(201);
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe("http://wp.test/wp-json/ask/v1/inquiries?x=1");
    expect(init.method).toBe("POST");
    expect(init.headers.get("authorization")).toBe("Bearer abc");
    expect(init.headers.get("x-ask-proxy-secret")).toBe("shared-secret");
    expect(init.headers.get("x-ask-client-ip")).toBe("198.51.100.7");
    expect(init.headers.get("x-forwarded-for")).toBeNull();
    expect(await new Response(init.body).text()).toBe('{"nama":"A"}');
  });

  it("forwards multipart uploads without altering content-type or bytes", async () => {
    vi.stubEnv("WP_API_URL", "http://wp.test");
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ id: 1, url: "https://wp.test/a.jpg" }), {
        status: 200,
        headers: { "content-type": "application/json" },
      })
    );
    vi.stubGlobal("fetch", fetchMock);
    const bytes = new Uint8Array([0xff, 0xd8, 0xff, 0x00, 0x7f]);

    const response = await forwardWpRequest(
      new Request("https://ask.test/api/wp/admin/media", {
        method: "POST",
        headers: { "content-type": "multipart/form-data; boundary=xyz" },
        body: bytes,
      }),
      "admin/media"
    );

    expect(response.status).toBe(200);
    const [, init] = fetchMock.mock.calls[0];
    expect(init.headers.get("content-type")).toBe(
      "multipart/form-data; boundary=xyz"
    );
    expect(Array.from(new Uint8Array(init.body))).toEqual(Array.from(bytes));
  });

  it("rejects oversized bodies, path traversal, and missing WP_API_URL", async () => {
    vi.stubEnv("WP_API_URL", "http://wp.test");
    const traversal = await forwardWpRequest(
      new Request("https://ask.test/api/wp/x"),
      "../admin/login"
    );
    expect(traversal.status).toBe(400);

    const oversized = await forwardWpRequest(
      new Request("https://ask.test/api/wp/inquiries", {
        method: "POST",
        headers: { "content-length": String(11 * 1024 * 1024) },
        body: "x",
      }),
      "inquiries"
    );
    expect(oversized.status).toBe(413);

    const badChars = await forwardWpRequest(
      new Request("https://ask.test/api/wp/x"),
      "admin/login%2f.."
    );
    expect(badChars.status).toBe(400);

    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        new Response("<html>error</html>", {
          status: 500,
          headers: { "content-type": "text/html; charset=utf-8" },
        })
      )
    );
    const htmlResp = await forwardWpRequest(
      new Request("https://ask.test/api/wp/settings"),
      "settings"
    );
    expect(htmlResp.status).toBe(502);

    vi.stubEnv("WP_API_URL", "");
    const missing = await forwardWpRequest(
      new Request("https://ask.test/api/wp/settings"),
      "settings"
    );
    expect(missing.status).toBe(503);
  });
});

describe("Snapshot demo mode writes", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("posts inquiries to WordPress instead of faking success", async () => {
    vi.stubEnv("VITE_DEMO_SNAPSHOT", "1");
    vi.stubEnv("WP_API_URL", "http://wp.test");
    vi.stubGlobal("window", {});
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ ok: true, message: "Tersimpan" }), {
        status: 201,
        headers: { "content-type": "application/json" },
      })
    );
    vi.stubGlobal("fetch", fetchMock);

    const res = await submitInquiry({
      jenis: "kontak",
      nama: "Budi",
      whatsapp: "081234567890",
      persetujuan: true,
    });

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock.mock.calls[0][0]).toBe("/api/wp/inquiries");
    expect(res.data).toEqual({ ok: true, message: "Tersimpan" });
  });

  it("serves public reads from the snapshot", async () => {
    vi.stubEnv("VITE_DEMO_SNAPSHOT", "1");
    vi.stubGlobal(
      "fetch",
      vi.fn().mockRejectedValue(new Error("should not fetch"))
    );

    const settings = await fetchBusinessSettings();
    expect(typeof settings.whatsappNumber).toBe("string");
    expect(settings.whatsappNumber.length).toBeGreaterThan(0);
  });
});
