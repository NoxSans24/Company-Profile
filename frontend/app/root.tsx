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
import { MotionConfig, motion } from "motion/react";
import { fetchBusinessSettings } from "~/lib/wp-api";
import { SiteHeader } from "~/components/layout/site-header";
import { SiteFooter } from "~/components/layout/site-footer";
import { FloatingActions } from "~/components/floating-actions";
import { Button } from "~/components/ui/button";
import { ToastProvider } from "~/components/ui/toast";
import "./app.css";

export const links: Route.LinksFunction = () => [
  { rel: "icon", type: "image/png", href: "/images/logo-ask-icon.png" },
  { rel: "preload", as: "image", href: "/images/hero-villa.jpg" },
  { rel: "preconnect", href: "https://fonts.googleapis.com" },
  {
    rel: "preconnect",
    href: "https://fonts.gstatic.com",
    crossOrigin: "anonymous",
  },
  {
    rel: "stylesheet",
    href: "https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,400..700;1,9..40,400..600&family=Playfair+Display:wght@500;600;700&display=swap",
  },
];

export async function loader({ request }: Route.LoaderArgs) {
  const settings = await fetchBusinessSettings();
  const url = new URL(request.url);
  return {
    settings,
    canonicalUrl: `${url.origin}${url.pathname}`,
    isAdminPath: url.pathname.startsWith("/admin"),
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
      <body className="flex min-h-screen flex-col bg-canvas text-petrol">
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
      <MotionConfig reducedMotion="user">
        <ToastProvider>
          <meta name="robots" content="noindex, nofollow" />
          {topBar}
          <Outlet context={{ settings }} />
        </ToastProvider>
      </MotionConfig>
    );
  }

  return (
    <MotionConfig reducedMotion="user">
      <ToastProvider>
        <link rel="canonical" href={canonicalUrl} />
        {topBar}
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded focus:bg-petrol focus:px-4 focus:py-2.5 focus:text-xs focus:font-semibold focus:text-white focus:shadow-lg"
        >
          Lewati ke konten utama
        </a>
        <SiteHeader logoUrl={settings.logoUrl} />
        <main id="main-content" className="flex-1">
          <motion.div
            key={pathname}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          >
            <Outlet context={{ settings }} />
          </motion.div>
        </main>
        <SiteFooter settings={settings} />
        <FloatingActions settings={settings} />
      </ToastProvider>
    </MotionConfig>
  );
}

export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
  let title = "Terjadi Kesalahan";
  let details = "Halaman gagal dimuat. Silakan coba muat ulang.";

  if (isRouteErrorResponse(error)) {
    title = error.status === 404 ? "Halaman Tidak Ditemukan" : `Error ${error.status}`;
    details =
      error.status === 404
        ? "Halaman yang Anda cari tidak tersedia atau telah dipindahkan."
        : error.statusText || details;
  }

  return (
    <>
      <SiteHeader />
      <main className="mx-auto flex min-h-[70vh] max-w-xl flex-col items-center justify-center px-4 text-center">
        <p className="text-xs font-semibold uppercase tracking-widest text-crimson">
          Amanah Selaras Karya
        </p>
        <h1 className="mt-2 font-serif text-3xl font-medium text-petrol">{title}</h1>
        <p className="mt-3 text-sm text-petrol-muted">{details}</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Button asChild variant="primary">
            <Link to="/">Kembali ke Beranda</Link>
          </Button>
          <Button asChild variant="outline">
            <Link to="/katalog">Lihat Katalog</Link>
          </Button>
        </div>
      </main>
    </>
  );
}