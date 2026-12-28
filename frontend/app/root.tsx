import {
  isRouteErrorResponse,
  Links,
  Meta,
  Outlet,
  Scripts,
  ScrollRestoration,
  useLoaderData,
  useLocation,
  useNavigation,
  Link,
} from "react-router";
import type { Route } from "./+types/root";
import { fetchBusinessSettings } from "~/lib/wp-api";
import { SiteHeader } from "~/components/layout/site-header";
import { SiteFooter } from "~/components/layout/site-footer";
import { FloatingActions } from "~/components/floating-actions";
import { Button } from "~/components/ui/button";
import { ToastProvider } from "~/components/ui/toast";
import "./app.css";

export const links: Route.LinksFunction = () => [
  { rel: "icon", type: "image/png", href: "/images/logo-ask-icon.png" },
  { rel: "preconnect", href: "https://fonts.googleapis.com" },
  {
    rel: "preconnect",
    href: "https://fonts.gstatic.com",
    crossOrigin: "anonymous",
  },
  {
    rel: "stylesheet",
    href: "https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700;800&display=swap",
  },
];

export async function loader({ request }: Route.LoaderArgs) {
  const settings = await fetchBusinessSettings();
  const url = new URL(request.url);
  return {
    settings,
    canonicalUrl: `${url.origin}${url.pathname}`,
  };
}

export function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <Meta />
        <Links />
      </head>
      <body className="flex min-h-screen flex-col bg-canvas text-ask-ink antialiased selection:bg-seafoam/40 selection:text-ask-ink">
        {children}
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

export default function App() {
  const { settings, canonicalUrl } = useLoaderData<typeof loader>();
  const { pathname } = useLocation();
  const navigation = useNavigation();
  const isAdminRoute = pathname.startsWith("/admin");
  const isNavigating = navigation.state === "loading";

  const topBar = isNavigating ? (
    <div
      role="progressbar"
      aria-label="Memuat halaman"
      className="fixed inset-x-0 top-0 z-50 h-0.5 animate-pulse bg-crimson"
    />
  ) : null;

  if (isAdminRoute) {
    return (
      <ToastProvider>
        <meta name="robots" content="noindex, nofollow" />
        {topBar}
        <Outlet context={{ settings }} />
      </ToastProvider>
    );
  }

  return (
    <ToastProvider>
      <link rel="canonical" href={canonicalUrl} />
      {topBar}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-petrol-dark focus:px-4 focus:py-2.5 focus:text-xs focus:font-semibold focus:text-white focus:shadow-lg"
      >
        Lewati ke konten utama
      </a>
      <SiteHeader settings={settings} />
      <main id="main-content" className="flex-1">
        <div key={pathname} className="ask-page-enter">
          <Outlet context={{ settings }} />
        </div>
      </main>
      <SiteFooter settings={settings} />
      <FloatingActions settings={settings} />
    </ToastProvider>
  );
}

export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
  if (typeof console !== "undefined" && error) {
    console.error("[ASK ErrorBoundary]", error);
  }

  let title = "Terjadi Kesalahan";
  let details = "Halaman gagal dimuat. Silakan coba muat ulang.";

  if (isRouteErrorResponse(error)) {
    title = error.status === 404 ? "Halaman Tidak Ditemukan" : `Error ${error.status}`;
    details =
      error.status === 404
        ? "Halaman yang Anda cari tidak tersedia atau telah dipindahkan."
        : error.statusText || details;
  } else if (error instanceof Error && error.message) {
    details = `${details} (${error.message})`;
  }

  return (
    <>
      <SiteHeader />
      <main className="mx-auto flex min-h-[70vh] max-w-xl flex-col items-center justify-center px-4 text-center">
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
      </main>
    </>
  );
}
