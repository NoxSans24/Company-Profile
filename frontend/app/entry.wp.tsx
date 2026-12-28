import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import {
  createBrowserRouter,
  isRouteErrorResponse,
  Link,
  RouterProvider,
  ScrollRestoration,
  useRouteError,
  type LoaderFunctionArgs,
  type RouteObject,
} from "react-router";
import App, { ErrorBoundary } from "./root";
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

type RouteModule = {
  default: React.ComponentType;
  loader?: (args: never) => unknown;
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

function lazyRoute(importer: () => Promise<RouteModule>) {
  return async () => {
    const mod = await importer();
    return {
      Component: mod.default,
      loader: mod.loader as RouteObject["loader"],
      ErrorBoundary: (mod.ErrorBoundary ??
        ChildRouteErrorBoundary) as RouteObject["ErrorBoundary"],
    };
  };
}

function WpRootShell() {
  return (
    <>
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
  return {
    settings,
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
      ErrorBoundary: ErrorBoundary as RouteObject["ErrorBoundary"],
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
          Component: () => (
            <ErrorBoundary
              error={{
                status: 404,
                statusText: "Not Found",
                data: null,
                internal: true,
              }}
              params={{}}
            />
          ),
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
