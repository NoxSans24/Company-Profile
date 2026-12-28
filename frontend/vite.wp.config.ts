import path from "node:path";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vite";
import tsconfigPaths from "vite-tsconfig-paths";

export default defineConfig({
  plugins: [tailwindcss(), tsconfigPaths()],
  publicDir: "public",
  base: "/wp-content/themes/ask-theme/build/",
  build: {
    outDir: path.resolve(
      __dirname,
      "../wordpress/wp-content/themes/ask-theme/build"
    ),
    emptyOutDir: true,
    manifest: true,
    rollupOptions: {
      input: path.resolve(__dirname, "app/entry.wp.tsx"),
    },
  },
});
