import { defineConfig, mergeConfig } from "vitest/config";
import viteConfig from "./vite.config";

export default mergeConfig(
  viteConfig,
  defineConfig({
    test: {
      environment: "jsdom",
      include: ["tests/**/*.test.{ts,tsx}"],
      setupFiles: ["./tests/setup.ts"],
      restoreMocks: true,
      // Placeholder values only. Every module that would use a key is mocked.
      env: {
        VITE_GEMINI_API_KEY: "test-gemini-key",
        VITE_GOOGLE_PLACE_API_KEY: "test-places-key",
        VITE_FIREBASE_API_KEY: "test-firebase-key",
      },
    },
  })
);
