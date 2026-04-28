import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { viteSingleFile } from "vite-plugin-singlefile";

export default defineConfig(({ mode }) => {
  const offline = mode === "offline";
  const base = offline ? "./" : "/design-auto-generator/";
  return {
    base,
    plugins: offline ? [react(), viteSingleFile()] : [react()],
    build: offline
      ? {
          assetsInlineLimit: 100_000_000,
          cssCodeSplit: false,
          sourcemap: false,
          rollupOptions: {
            output: {
              inlineDynamicImports: true,
              // 关键：离线 file:// 下避免 module script 被拦截
              format: "iife",
            },
          },
        }
      : undefined,
    server: {
      port: 5173,
      strictPort: true,
    },
  };
});

