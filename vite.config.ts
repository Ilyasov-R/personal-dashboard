import react from "@vitejs/plugin-react";
import type { IncomingMessage, ServerResponse } from "node:http";
import type { Plugin } from "vite";
import { defineConfig } from "vitest/config";
import { getNews, NEWS_CACHE_CONTROL } from "./server/news.ts";

function newsApiPlugin(): Plugin {
  return {
    name: "local-news-api",
    configureServer(server) {
      server.middlewares.use("/api/news", (request, response, next) => {
        void sendNewsResponse(request, response).catch(next);
      });
    },
  };
}

async function sendNewsResponse(
  request: IncomingMessage,
  response: ServerResponse,
): Promise<void> {
  if (request.method !== "GET") {
    response.statusCode = 405;
    response.setHeader("Allow", "GET");
    response.end();
    return;
  }

  const result = await getNews();
  response.statusCode = result.status;
  response.setHeader("Content-Type", "application/json; charset=utf-8");
  response.setHeader(
    "Cache-Control",
    result.status === 200 ? NEWS_CACHE_CONTROL : "no-store",
  );
  response.end(JSON.stringify(result.body));
}

export default defineConfig({
  plugins: [react(), newsApiPlugin()],
  test: {
    globals: true,
    include: ["src/**/*.test.ts", "src/**/*.test.tsx", "server/**/*.test.ts"],
  },
});
