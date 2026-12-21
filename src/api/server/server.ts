import { cookies, headers } from 'next/headers';
import { getCurrentUser } from '@Api/auth';
import { type ApiClient, createApiClient } from '@Api/client';
import type { CurrentUser } from '@Schemas/auth';

// Server Components only: calls the backend directly (no proxy on the server, BACKEND_URL, e.g.
// http://localhost:3001/api) and forwards the incoming cookies, so the API sees the same user as
// the browser, and the client's address, so the API's per-IP rate limit counts the user.
const serverClient = async (baseURL: string): Promise<ApiClient> => {
  const forwardedFor = (await headers()).get('x-forwarded-for');

  return createApiClient({
    baseURL,
    headers: {
      cookie: (await cookies()).toString(),
      ...(forwardedFor ? { 'x-forwarded-for': forwardedFor } : {}),
    },
  });
};

/** The logged-in user for this request, or `null` (anonymous, no backend, or it failed). */
export const getServerUser = async (): Promise<CurrentUser | null> => {
  const baseURL = process.env.BACKEND_URL;

  if (!baseURL) {
    return null;
  }

  const user = await getCurrentUser(await serverClient(baseURL));

  return user.ok ? user.value : null;
};
