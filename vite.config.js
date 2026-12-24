import { defineConfig } from "vite";
export default defineConfig({
  root: "src",
  publicDir: "../public",
  server: { fs: { allow: [".."] } },
  base: "./",
  build: { outDir: "../site", emptyOutDir: true },
});
