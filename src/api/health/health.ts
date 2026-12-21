import type { ApiClient, ApiError } from '@Api/client';
import { type Health, healthSchema } from '@Schemas/health';
import type { Result } from '@Libs/result';

export const getHealth = (client: ApiClient): Promise<Result<Health, ApiError>> =>
  client.get('/health', healthSchema);
