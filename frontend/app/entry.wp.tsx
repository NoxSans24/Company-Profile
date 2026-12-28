import { StrictMode, useEffect } from "react";
import { createRoot } from "react-dom/client";
import {
  createBrowserRouter,
  isRouteErrorResponse,
  Link,
  RouterProvider,
  ScrollRestoration,
  useLocation,
  useMatches,
  useRouteError,
  type LoaderFunctionArgs,
  type RouteObject,
} from "react-router";
import App from "./root";
import { Button } from "~/components/ui/button";
import { fetchBusinessSettings, type BusinessSettings } from "~/lib/wp-api";
import "./app.css";

interface WpRuntimeConfig {
  restUrl?: string;
  siteUrl?: string;
  homeUrl?: string;
  basePath?: string;
  themeUrl?: string;
  settings?: BusinessSettings;
}

declare global {
  interface Window {
    __ASK_WP_CONFIG__?: WpRuntimeConfig;
  }
}

type MetaEntry = {
  title?: string;
  name?: string;
  content?: string;
};

type RouteModule = {
  default: React.ComponentType;
  loader?: (args: never) => unknown;
  meta?: (args: never) => unknown;
  ErrorBoundary?: React.ComponentType<{ error: unknown }>;
};

function ChildRouteErrorBoundary() {
  const error = useRouteError();
  if (typeof console !== "undefined" && error) {
    console.error("[ASK Route Error]", error);
  }

  let title = "Terjadi Kesalahan";
  let details = "Halaman gagal dimuat. Silakan coba muat ulang.";

  if (isRouteErrorResponse(error)) {
    title =
      error.status === 404 ? "Halaman Tidak Ditemukan" : `Error ${error.status}`;
    details =
      error.status === 404
        ? "Halaman yang Anda cari tidak tersedia atau telah dipindahkan."
        : error.statusText || details;
  } else if (error instanceof Error && error.message) {
    details = `${details} (${error.message})`;
  }

  return (
    <section className="mx-auto flex min-h-[60vh] max-w-xl flex-col items-center justify-center px-4 text-center">
      <p className="font-editorial text-2xl text-petrol">
        Amanah Selaras Karya
      </p>
      <h1 className="mt-2 font-display text-3xl font-semibold text-ask-ink">
        {title}
      </h1>
      <p className="mt-3 text-sm text-ask-muted">{details}</p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Button asChild variant="primary" className="rounded-full">
          <Link to="/">Kembali ke Beranda</Link>
        </Button>
        <Button asChild variant="outline" className="rounded-full">
          <Link to="/katalog">Lihat Katalog</Link>
        </Button>
      </div>
    </section>
  );
}

function NotFoundContent() {
  return (
    <section className="mx-auto flex min-h-[60vh] max-w-xl flex-col items-center justify-center px-4 text-center">
      <p className="font-editorial text-2xl text-petrol">
        Amanah Selaras Karya
      </p>
      <h1 className="mt-2 font-display text-3xl font-semibold text-ask-ink">
        Halaman Tidak Ditemukan
      </h1>
      <p className="mt-3 text-sm text-ask-muted">
        Halaman yang Anda cari tidak tersedia atau telah dipindahkan.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Button asChild variant="primary" className="rounded-full">
          <Link to="/">Kembali ke Beranda</Link>
        </Button>
        <Button asChild variant="outline" className="rounded-full">
          <Link to="/katalog">Lihat Katalog</Link>
        </Button>
      </div>
    </section>
  );
}

function WpRootErrorBoundary() {
  return (
    <div className="flex min-h-screen flex-col bg-canvas">
      <main id="main-content" className="flex flex-1 items-center justify-center">
        <ChildRouteErrorBoundary />
      </main>
    </div>
  );
}

function lazyRoute(importer: () => Promise<RouteModule>) {
  return async () => {
    const mod = await importer();
    return {
      Component: mod.default,
      loader: mod.loader as RouteObject["loader"],
      handle: mod.meta ? { meta: mod.meta } : undefined,
      ErrorBoundary: (mod.ErrorBoundary ??
        ChildRouteErrorBoundary) as RouteObject["ErrorBoundary"],
    };
  };
}

function WpRouteMetaSync() {
  const matches = useMatches();
  const location = useLocation();

  useEffect(() => {
    for (let i = matches.length - 1; i >= 0; i -= 1) {
      const m = matches[i];
      const metaFn = (
        m.handle as { meta?: (args: Record<string, unknown>) => unknown } | undefined
      )?.meta;
      if (typeof metaFn !== "function") continue;
      const entries = metaFn({
        data: m.data,
        loaderData: m.data,
        params: (m.params ?? {}) as Record<string, string | undefined>,
        location,
        matches,
      }) as MetaEntry[];
      if (!Array.isArray(entries)) continue;
      const titleEntry = entries.find((e) => typeof e?.title === "string");
      if (titleEntry?.title) {
        document.title = titleEntry.title;
      }
      const descEntry = entries.find(
        (e) => e?.name === "description" && typeof e.content === "string"
      );
      if (descEntry?.content) {
        let metaEl = document.querySelector('meta[name="description"]');
        if (!metaEl) {
          metaEl = document.createElement("meta");
          metaEl.setAttribute("name", "description");
          document.head.appendChild(metaEl);
        }
        metaEl.setAttribute("content", descEntry.content);
      }
      break;
    }
  }, [matches, location]);

  return null;
}

function WpRootShell() {
  return (
    <>
      <WpRouteMetaSync />
      <App />
      <ScrollRestoration />
    </>
  );
}

let usedInitialSettings = false;

async function wpRootLoader({ request }: LoaderFunctionArgs) {
  const url = new URL(request.url);
  const preloaded = window.__ASK_WP_CONFIG__?.settings;
  if (!usedInitialSettings && preloaded && preloaded.whatsappNumber !== undefined) {
    usedInitialSettings = true;
    return {
      settings: preloaded,
      canonicalUrl: `${url.origin}${url.pathname}`,
    };
  }
  const settings = await fetchBusinessSettings();
  const preloadedTestimonials = preloaded?.siteContent?.testimonials;
  const mergedSettings: BusinessSettings =
    (!settings.siteContent?.testimonials?.length && preloadedTestimonials?.length)
      ? {
          ...settings,
          siteContent: {
            ...settings.siteContent,
            testimonials: preloadedTestimonials,
          },
        }
      : settings;
  return {
    settings: mergedSettings,
    canonicalUrl: `${url.origin}${url.pathname}`,
  };
}

const rawBasePath = window.__ASK_WP_CONFIG__?.basePath || "/";
const basename =
  rawBasePath.length > 1 ? rawBasePath.replace(/\/+$/, "") : "/";

const router = createBrowserRouter(
  [
    {
      path: "/",
      Component: WpRootShell,
      loader: wpRootLoader,
      ErrorBoundary: WpRootErrorBoundary as RouteObject["ErrorBoundary"],
      children: [
        { index: true, lazy: lazyRoute(() => import("./routes/home")) },
        { path: "katalog", lazy: lazyRoute(() => import("./routes/katalog")) },
        {
          path: "properti/:slug",
          lazy: lazyRoute(() => import("./routes/properti.$slug")),
        },
        {
          path: "titip-jual",
          lazy: lazyRoute(() => import("./routes/titip-jual")),
        },
        {
          path: "tentang-kami",
          lazy: lazyRoute(() => import("./routes/tentang-kami")),
        },
        { path: "kontak", lazy: lazyRoute(() => import("./routes/kontak")) },
        { path: "faq", lazy: lazyRoute(() => import("./routes/faq")) },
        { path: "artikel", lazy: lazyRoute(() => import("./routes/artikel")) },
        {
          path: "artikel/:slug",
          lazy: lazyRoute(() => import("./routes/artikel.$slug")),
        },
        {
          path: "admin/login",
          lazy: lazyRoute(() => import("./routes/admin.login")),
        },
        {
          path: "admin",
          lazy: lazyRoute(() => import("./routes/admin._index")),
        },
        {
          path: "admin/properti/:id",
          lazy: lazyRoute(() => import("./routes/admin.properti.$id")),
        },
        {
          path: "admin/konten",
          lazy: lazyRoute(() => import("./routes/admin.konten")),
        },
        {
          path: "admin/artikel",
          lazy: lazyRoute(() => import("./routes/admin.artikel")),
        },
        {
          path: "admin/faq",
          lazy: lazyRoute(() => import("./routes/admin.faq")),
        },
        {
          path: "admin/sampah",
          lazy: lazyRoute(() => import("./routes/admin.sampah")),
        },
        {
          path: "admin/aktivitas",
          lazy: lazyRoute(() => import("./routes/admin.aktivitas")),
        },
        {
          path: "admin/pengguna",
          lazy: lazyRoute(() => import("./routes/admin.pengguna")),
        },
        {
          path: "admin/permintaan",
          lazy: lazyRoute(() => import("./routes/admin.permintaan")),
        },
        {
          path: "admin/pengaturan",
          lazy: lazyRoute(() => import("./routes/admin.pengaturan")),
        },
        {
          path: "*",
          Component: NotFoundContent,
        },
      ],
    },
  ],
  { basename }
);

const rootEl = document.getElementById("root");
if (rootEl) {
  createRoot(rootEl).render(
    <StrictMode>
      <RouterProvider router={router} />
    </StrictMode>
  );
}
