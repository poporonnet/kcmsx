/// <reference types="vitest" />
import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [react()],
  test: {
    globals: true,
    environment: "jsdom",
    include: ["src/**/*.{test,spec}.{ts,tsx}"],
    reporters: "dot",
    setupFiles: "./test/setup.ts",
  },
  resolve: {
    alias: {
      "@": __dirname + "/src",
    },
  },
});
