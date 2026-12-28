import type { Route } from "./+types/api.wp.$";
import { getWpBaseUrl } from "~/lib/wp-api";

export async function forwardWpRequest(
  request: Request,
  splat: string | undefined
): Promise<Response> {
  const base = getWpBaseUrl();
  if (!base) {
    return Response.json(
      { error: "URL API WordPress belum dikonfigurasi." },
      { status: 503 }
    );
  }

  const rest = (splat || "").replace(/^\/+/, "");
  if (!rest || rest.includes("..") || !/^[a-z0-9/_-]+$/i.test(rest)) {
    return Response.json({ error: "Endpoint tidak valid." }, { status: 400 });
  }

  const headers = new Headers({ Accept: "application/json" });
  for (const name of ["authorization", "content-type"]) {
    const value = request.headers.get(name);
    if (value) headers.set(name, value);
  }
  // WordPress only trusts this client IP when the shared proxy secret matches its wp-config.
  const proxySecret = process.env.ASK_PROXY_SECRET;
  const xffParts = (request.headers.get("x-forwarded-for") || "")
    .split(",")
    .map((p) => p.trim())
    .filter(Boolean);
  const clientIp = (
    request.headers.get("x-vercel-forwarded-for")?.split(",")[0] ||
    request.headers.get("cf-connecting-ip") ||
    request.headers.get("x-real-ip") ||
    xffParts[xffParts.length - 1] ||
    ""
  ).trim();
  if (proxySecret && clientIp) {
    headers.set("x-ask-proxy-secret", proxySecret);
    headers.set("x-ask-client-ip", clientIp);
  }

  const url = new URL(request.url);
  const target = `${base}/wp-json/ask/v1/${rest}${url.search}`;
  const hasBody = !["GET", "HEAD"].includes(request.method);
  const isMedia = rest.startsWith("admin/media");
  const MAX_BODY_BYTES = isMedia ? 11 * 1024 * 1024 : 10 * 1024 * 1024;
  let body: ArrayBuffer | undefined;
  if (hasBody) {
    const declared = Number(request.headers.get("content-length") || 0);
    if (declared > MAX_BODY_BYTES) {
      return Response.json({ error: "Ukuran data terlalu besar." }, { status: 413 });
    }
    body = await request.arrayBuffer();
    if (body.byteLength > MAX_BODY_BYTES) {
      return Response.json({ error: "Ukuran data terlalu besar." }, { status: 413 });
    }
  }

  try {
    const res = await fetch(target, {
      method: request.method,
      headers,
      body,
      redirect: "manual",
      signal: AbortSignal.timeout(isMedia ? 25000 : 10000),
    });
    const contentType = res.headers.get("content-type") || "application/json";
    if (contentType.toLowerCase().includes("text/html")) {
      return Response.json(
        { error: "Respons server WordPress tidak valid." },
        { status: 502, headers: { "X-Content-Type-Options": "nosniff" } }
      );
    }
    const emptyBody = res.status === 204 || res.status === 304 || request.method === "HEAD";
    return new Response(emptyBody ? null : await res.text(), {
      status: res.status,
      headers: {
        "Content-Type": contentType,
        "Cache-Control": "no-store",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return Response.json(
      {
        error:
          "Tidak dapat terhubung ke server WordPress. Periksa koneksi atau status server CMS.",
      },
      { status: 502 }
    );
  }
}

export async function loader({ request, params }: Route.LoaderArgs) {
  return forwardWpRequest(request, params["*"]);
}

export async function action({ request, params }: Route.ActionArgs) {
  return forwardWpRequest(request, params["*"]);
}
