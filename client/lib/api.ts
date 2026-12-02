/**
 * Type-safe DevMind API client instance for Next.js web application.
 */

import { DevMindApiClient } from "@devmind/common/api";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  (typeof window !== "undefined"
    ? `${window.location.protocol}//${window.location.hostname}:8000`
    : "http://localhost:8000");

type TokenProvider = () => Promise<string | null> | string | null;

let globalTokenProvider: TokenProvider | undefined;

/**
 * Register a global auth token provider (used by AuthProvider's Clerk bridge)
 * so the shared `apiClient` singleton attaches Bearer tokens automatically.
 */
export function setApiTokenProvider(provider: TokenProvider | undefined) {
  globalTokenProvider = provider;
}

/**
 * Create a configured DevMindApiClient instance.
 * Accepts an optional token retriever function (e.g. from Clerk auth).
 */
export function createApiClient(getToken?: TokenProvider) {
  return new DevMindApiClient({
    baseUrl: API_BASE_URL,
    getToken: getToken ?? (() => globalTokenProvider?.() ?? null),
  });
}

/**
 * Default client singleton; automatically authenticated when ClerkTokenBridge is mounted.
 */
export const apiClient = createApiClient();
