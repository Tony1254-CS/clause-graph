import { defineConfig } from "vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import { nitro } from "nitro/vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

const allowedHosts = [
  "clause-graph-production.up.railway.app",
  ".railway.app",
  ".up.railway.app",
  "clause-graph.onrender.com",
  ".onrender.com",
  ".vercel.app",
  ".trycloudflare.com",
  "localhost",
  "127.0.0.1",
];

export default defineConfig({
  resolve: {
    tsconfigPaths: true,
  },
  plugins: [
    tailwindcss(),
    tanstackStart({
      server: { entry: "server" },
    }),
    nitro(),
    react(),
  ],
  server: {
    host: "0.0.0.0",
    watch: {
      ignored: ["**/recordings/**", "**/*.webm", "**/.output/**"],
    },
    allowedHosts,
  },
  preview: {
    host: "0.0.0.0",
    allowedHosts,
  },
});

