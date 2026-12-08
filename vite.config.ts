import path from "path";
import tailwindcss from "@tailwindcss/vite";

import { defineConfig, loadEnv, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import { POST } from "./api/generate-trip";

// Serves api/generate-trip.ts during `npm run dev`, the way Vercel serves it in production.
const tripApi = (): Plugin => ({
  name: "trip-api",
  configureServer(server) {
    const environment = loadEnv(
      server.config.mode,
      server.config.envDir || process.cwd(),
      "",
    );
    process.env.GEMINI_API_KEY ??= environment.GEMINI_API_KEY;

    server.middlewares.use("/api/generate-trip", async (request, response) => {
      const chunks: Buffer[] = [];

      for await (const chunk of request) {
        chunks.push(chunk);
      }

      const result = await POST(
        new Request("http://localhost/api/generate-trip", {
          method: "POST",
          body: Buffer.concat(chunks).toString(),
        }),
      );

      response.statusCode = result.status;
      response.setHeader("Content-Type", "application/json");
      response.end(await result.text());
    });
  },
});

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss(), tripApi()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
});
