import type { z } from 'zod';
import type {
  currentUserSchema,
  emailSchema,
  loginChallengeSchema,
  loginCodeSchema,
  loginSchema,
  PERMISSIONS,
  ROLES,
  registerSchema,
  resetPasswordSchema,
} from './auth.schema';

export type CurrentUser = z.output<typeof currentUserSchema>;
export type LoginChallenge = z.output<typeof loginChallengeSchema>;
export type Permission = (typeof PERMISSIONS)[number];
export type Role = (typeof ROLES)[number];

export type RegisterInput = z.input<typeof registerSchema>;
export type LoginInput = z.input<typeof loginSchema>;
export type LoginCodeInput = z.input<typeof loginCodeSchema>;
export type EmailInput = z.input<typeof emailSchema>;
export type ResetPasswordInput = z.input<typeof resetPasswordSchema>;
