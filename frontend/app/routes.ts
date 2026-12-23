import { type RouteConfig, index, route } from "@react-router/dev/routes";

export default [
  index("routes/home.tsx"),
  route("katalog", "routes/katalog.tsx"),
  route("properti/:slug", "routes/properti.$slug.tsx"),
  route("titip-jual", "routes/titip-jual.tsx"),
  route("tentang-kami", "routes/tentang-kami.tsx"),
  route("kontak", "routes/kontak.tsx"),
  route("faq", "routes/faq.tsx"),
  route("artikel", "routes/artikel.tsx"),
  route("artikel/:slug", "routes/artikel.$slug.tsx"),
  route("robots.txt", "routes/robots[.]txt.tsx"),
  route("sitemap.xml", "routes/sitemap[.]xml.tsx"),
  route("api/wp/*", "routes/api.wp.$.tsx"),
  route("admin/login", "routes/admin.login.tsx"),
  route("admin", "routes/admin._index.tsx"),
  route("admin/properti/:id", "routes/admin.properti.$id.tsx"),
  route("admin/konten", "routes/admin.konten.tsx"),
  route("admin/artikel", "routes/admin.artikel.tsx"),
  route("admin/faq", "routes/admin.faq.tsx"),
  route("admin/permintaan", "routes/admin.permintaan.tsx"),
  route("admin/pengaturan", "routes/admin.pengaturan.tsx"),
] satisfies RouteConfig;
