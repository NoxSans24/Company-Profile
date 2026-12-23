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
  const forwardedFor =
    request.headers.get("x-forwarded-for") || request.headers.get("x-real-ip");
  if (forwardedFor) headers.set("x-forwarded-for", forwardedFor);

  const url = new URL(request.url);
  const target = `${base}/wp-json/ask/v1/${rest}${url.search}`;
  const hasBody = !["GET", "HEAD"].includes(request.method);

  try {
    const res = await fetch(target, {
      method: request.method,
      headers,
      body: hasBody ? await request.text() : undefined,
      signal: AbortSignal.timeout(10000),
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
