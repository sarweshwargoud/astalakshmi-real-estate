import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import tailwind from "@tailwindcss/vite";
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";
async function configure(server) {
  Object.assign(process.env, loadEnv("development", process.cwd(), ""));
  const moduleAt = (p) => import(pathToFileURL(resolve(p)).href);
  const { handle } = await moduleAt("api/estate.mjs");
  const demo = process.env.SUPABASE_URL
    ? null
    : (globalThis.estateDemo ??= (await moduleAt("server/demo.mjs")).demo());
  server.middlewares.use("/api/estate", (req, res) => handle(req, res, demo));
}
export default defineConfig({
  plugins: [
    react(),
    tailwind(),
    {
      name: "estate",
      configureServer: configure,
      configurePreviewServer: configure,
    },
  ],
  server: {
    fs: {
      deny: [
        ".env",
        ".env.*",
        "**/.demo/**",
        "**/.git/**",
        "**/tmp/**",
        "**/*.{crt,pem}",
      ],
    },
    watch: { ignored: ["**/.demo/**", "**/tmp/**"] },
  },
  build: { chunkSizeWarningLimit: 650 },
});
