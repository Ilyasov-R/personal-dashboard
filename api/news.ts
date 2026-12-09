import type { IncomingMessage, ServerResponse } from "node:http";
import { getNews, NEWS_CACHE_CONTROL } from "../server/news.ts";

export default async function handler(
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
