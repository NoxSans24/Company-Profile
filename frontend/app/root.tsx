import {
  isRouteErrorResponse,
  Links,
  Meta,
  Outlet,
  Scripts,
  ScrollRestoration,
  useLoaderData,
  useLocation,
  Link,
} from "react-router";
import type { Route } from "./+types/root";
import { MotionConfig, motion } from "motion/react";
import { fetchBusinessSettings } from "~/lib/wp-api";
import { SiteHeader } from "~/components/layout/site-header";
import { SiteFooter } from "~/components/layout/site-footer";
import { FloatingActions } from "~/components/floating-actions";
import { Button } from "~/components/ui/button";
import "./app.css";

export const links: Route.LinksFunction = () => [
  { rel: "preconnect", href: "https://fonts.googleapis.com" },
  {
    rel: "preconnect",
    href: "https://fonts.gstatic.com",
    crossOrigin: "anonymous",
  },
  {
    rel: "stylesheet",
    href: "https://fonts.googleapis.com/css2?family=Lora:wght@500;600&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap",
  },
];

export async function loader() {
  const settings = await fetchBusinessSettings();
  return { settings };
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
  const { settings } = useLoaderData<typeof loader>();
  const { pathname } = useLocation();
  const isAdminRoute = pathname.startsWith("/admin");

  if (isAdminRoute) {
    return (
      <MotionConfig reducedMotion="user">
        <Outlet context={{ settings }} />
      </MotionConfig>
    );
  }

  return (
    <MotionConfig reducedMotion="user">
      <SiteHeader />
      <main id="main-content" className="flex-1">
        <motion.div
          key={pathname}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
        >
          <Outlet context={{ settings }} />
        </motion.div>
      </main>
      <SiteFooter settings={settings} />
      <FloatingActions settings={settings} />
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
    <main className="mx-auto flex min-h-[70vh] max-w-xl flex-col items-center justify-center px-4 text-center">
      <h1 className="font-serif text-3xl font-medium text-petrol">{title}</h1>
      <p className="mt-3 text-sm text-petrol-muted">{details}</p>
      <Button asChild variant="primary" className="mt-6">
        <Link to="/">Kembali ke Beranda</Link>
      </Button>
    </main>
  );
}