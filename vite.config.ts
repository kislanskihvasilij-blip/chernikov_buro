import path from "node:path"
import { defineConfig } from "vite"
import react from "@vitejs/plugin-react"
import tailwindcss from "@tailwindcss/vite"

// Both hosts (Vercel, Timeweb) serve the site from the domain root, and inner pages such as
// /katalog/lam/ need root-relative asset URLs, so base is "/".
export default defineConfig(({ isSsrBuild }) => ({
  base: "/",
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  // the server bundle (scripts/prerender.mjs) must not copy public/ a second time
  build: { copyPublicDir: !isSsrBuild },
}))
