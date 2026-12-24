import { z } from 'zod';

// The forms' schemas. Limits match the API's identity rules (the NestJS boilerplate's domain/identity); the
// API validates everything again. Messages are i18n keys (namespace `auth`), not display text.
export const NAME_MAX_LENGTH = 80;
export const USERNAME_MIN_LENGTH = 3;
export const USERNAME_MAX_LENGTH = 30;
export const PASSWORD_MIN_LENGTH = 8;
export const PASSWORD_MAX_LENGTH = 128;
export const LOGIN_CODE_LENGTH = 6;

const email = z.string().trim().min(1, 'emailRequired').pipe(z.email('emailInvalid'));
// Never trimmed: spaces are part of a password.
const password = z
  .string()
  .min(PASSWORD_MIN_LENGTH, 'passwordTooShort')
  .max(PASSWORD_MAX_LENGTH, 'passwordTooLong');

export const registerSchema = z
  .object({
    email,
    name: z.string().trim().min(1, 'nameRequired').max(NAME_MAX_LENGTH, 'nameTooLong'),
    password,
    username: z
      .string()
      .trim()
      .min(USERNAME_MIN_LENGTH, 'usernameTooShort')
      .max(USERNAME_MAX_LENGTH, 'usernameTooLong')
      .regex(/^[A-Za-z0-9._-]+$/, 'usernameInvalid'),
  })
  .refine(
    (values) =>
      values.password.toLowerCase() !== values.email.toLowerCase() &&
      values.password.toLowerCase() !== values.username.toLowerCase(),
    { message: 'passwordMatchesIdentity', path: ['password'] },
  );

export const loginSchema = z.object({
  identifier: z.string().trim().min(1, 'identifierRequired'),
  password: z.string().min(1, 'passwordRequired'),
});

export const loginCodeSchema = z.object({
  code: z
    .string()
    .trim()
    .regex(new RegExp(`^\\d{${LOGIN_CODE_LENGTH}}$`), 'codeInvalid'),
});

export const emailSchema = z.object({ email });

export const resetPasswordSchema = z
  .object({ confirm: z.string(), password })
  .refine((values) => values.password === values.confirm, {
    message: 'passwordsDiffer',
    path: ['confirm'],
  });

// Responses, validated at runtime like every API answer in this app (see api/health). They
// mirror the NestJS boilerplate's identity DTOs.
export const ROLES = ['member', 'admin'] as const;
export const USER_STATUSES = ['pending_verification', 'active', 'deactivated'] as const;
export const PERMISSIONS = [
  'task:create',
  'task:update:own',
  'task:update:any',
  'task:delete:own',
  'task:delete:any',
  'task:complete:own',
  'task:complete:any',
  'user:read',
  'user:list',
  'user:manage',
] as const;

/** The logged-in user (`GET /api/me`, `POST /api/auth/login/verify`). */
export const currentUserSchema = z
  .object({
    createdAt: z.iso.datetime(),
    email: z.string(),
    id: z.uuid(),
    locale: z.enum(['en', 'pt']),
    name: z.string(),
    // Unknown permissions (a newer API) are dropped rather than failing the whole response.
    permissions: z
      .array(z.string())
      .transform((list) =>
        list.filter((p): p is (typeof PERMISSIONS)[number] =>
          (PERMISSIONS as readonly string[]).includes(p),
        ),
      )
      .readonly(),
    role: z.enum(ROLES),
    status: z.enum(USER_STATUSES),
    username: z.string(),
  })
  .readonly();

/** The first login step's answer: the code went to `sentTo`. */
export const loginChallengeSchema = z
  .object({
    challengeId: z.uuid(),
    expiresAt: z.iso.datetime(),
    sentTo: z.string(),
  })
  .readonly();
