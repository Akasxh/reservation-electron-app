import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import electron from "vite-plugin-electron";
import renderer from "vite-plugin-electron-renderer";
import { resolve } from "node:path";

const root = resolve(__dirname, "src/renderer");

export default defineConfig({
  plugins: [
    react(),
    electron([
      {
        entry: resolve(__dirname, "src/main/index.ts"),
        vite: {
          build: {
            outDir: resolve(__dirname, "dist-electron/main"),
            rollupOptions: {
              external: ["electron"],
            },
          },
        },
      },
      {
        entry: resolve(__dirname, "src/preload/index.ts"),
        onstart(args) {
          args.reload();
        },
        vite: {
          build: {
            outDir: resolve(__dirname, "dist-electron/preload"),
            rollupOptions: {
              external: ["electron"],
            },
          },
        },
      },
    ]),
    renderer(),
  ],
  resolve: {
    alias: {
      "@shared": resolve(__dirname, "../shared"),
      "@": root,
    },
  },
  root,
  build: {
    outDir: resolve(__dirname, "dist"),
    emptyOutDir: true,
  },
});
