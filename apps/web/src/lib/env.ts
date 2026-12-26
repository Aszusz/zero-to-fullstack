const serverUrl = import.meta.env.VITE_SERVER_URL;

if (!serverUrl) {
  throw new Error("Missing required environment variable VITE_SERVER_URL in .env.");
}

try {
  new URL(serverUrl);
} catch {
  throw new Error("VITE_SERVER_URL must be an absolute URL in .env.");
}

export const webEnv = { serverUrl };
