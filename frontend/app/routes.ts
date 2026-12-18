import { type RouteConfig, index, route } from "@react-router/dev/routes";

export default [
  index("routes/home.tsx"),
  route("katalog", "routes/katalog.tsx"),
  route("properti/:slug", "routes/properti.$slug.tsx"),
  route("titip-jual", "routes/titip-jual.tsx"),
  route("tentang-kami", "routes/tentang-kami.tsx"),
  route("kontak", "routes/kontak.tsx"),
  route("faq", "routes/faq.tsx"),
] satisfies RouteConfig;
