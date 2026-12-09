import { cookies, headers } from 'next/headers';
import axios from 'axios';
import { getCurrentUser } from '@Api/auth';
import { withApiErrors } from '@Api/client';
import type { CurrentUser } from '@Schemas/auth';

// Server Components only: calls the backend directly (no proxy on the server, BACKEND_URL, e.g.
// http://localhost:3001/api) and forwards the incoming cookies, so the API sees the same user as
// the browser, and the client's address, so the API's per-IP rate limit counts the user.
const serverClient = async () => {
  const forwardedFor = (await headers()).get('x-forwarded-for');

  return withApiErrors(
    axios.create({
      baseURL: process.env.BACKEND_URL,
      headers: {
        cookie: (await cookies()).toString(),
        ...(forwardedFor ? { 'x-forwarded-for': forwardedFor } : {}),
      },
      timeout: 10_000,
    }),
  );
};

/** The logged-in user for this request, or `null` (anonymous, no backend, or it failed). */
export const getServerUser = async (): Promise<CurrentUser | null> => {
  if (!process.env.BACKEND_URL) {
    return null;
  }

  try {
    return await getCurrentUser(await serverClient());
  } catch {
    return null;
  }
};
