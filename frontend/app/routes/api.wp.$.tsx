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
  if (!rest || rest.includes("..")) {
    return Response.json({ error: "Endpoint tidak valid." }, { status: 400 });
  }

  const headers = new Headers({ Accept: "application/json" });
  for (const name of ["authorization", "content-type"]) {
    const value = request.headers.get(name);
    if (value) headers.set(name, value);
  }
  // WordPress only trusts this client IP when the shared proxy secret matches its wp-config.
  const proxySecret = process.env.ASK_PROXY_SECRET;
  const clientIp = (
    request.headers.get("x-forwarded-for")?.split(",")[0] ||
    request.headers.get("x-real-ip") ||
    ""
  ).trim();
  if (proxySecret && clientIp) {
    headers.set("x-ask-proxy-secret", proxySecret);
    headers.set("x-ask-client-ip", clientIp);
  }

  const url = new URL(request.url);
  const target = `${base}/wp-json/ask/v1/${rest}${url.search}`;
  const hasBody = !["GET", "HEAD"].includes(request.method);
  const MAX_BODY_BYTES = 10 * 1024 * 1024;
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
      signal: AbortSignal.timeout(rest.startsWith("admin/media") ? 25000 : 10000),
    });
    return new Response(await res.text(), {
      status: res.status,
      headers: {
        "Content-Type": res.headers.get("content-type") || "application/json",
        "Cache-Control": "no-store",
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
