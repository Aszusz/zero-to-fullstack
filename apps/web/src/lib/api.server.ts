const DEFAULT_API_INTERNAL_URL = "http://localhost:3000";

export function getApiInternalUrl(): URL {
  const value = process.env.API_INTERNAL_URL?.trim() || DEFAULT_API_INTERNAL_URL;
  const url = new URL(value);

  if (url.protocol !== "http:" && url.protocol !== "https:") {
    throw new Error("API_INTERNAL_URL must use http or https.");
  }

  return url;
}

export async function forwardToApi(request: Request): Promise<Response> {
  const requestUrl = new URL(request.url);
  const upstreamUrl = new URL(`${requestUrl.pathname}${requestUrl.search}`, getApiInternalUrl());
  const headers = new Headers(request.headers);
  headers.delete("connection");
  headers.delete("content-length");
  headers.delete("host");
  headers.delete("transfer-encoding");

  const hasBody = request.method !== "GET" && request.method !== "HEAD";
  const body = hasBody ? await request.arrayBuffer() : undefined;

  return fetch(upstreamUrl, {
    method: request.method,
    headers,
    body,
    redirect: "manual",
  });
}
