import { z } from 'zod';

const email = z
  .string()
  .trim()
  .toLowerCase()
  .min(3)
  .max(254)
  .email('Enter a valid email address');

// Length-based policy (NIST 800-63B): no composition rules, but a long enough floor and a hard
// ceiling so hashing can't be used as a CPU-exhaustion vector.
export const passwordSchema = z
  .string()
  .min(10, 'Password must be at least 10 characters')
  .max(128, 'Password must be at most 128 characters');

export const registerSchema = z
  .object({
    email,
    password: passwordSchema,
    businessName: z.string().trim().min(2, 'Business name is too short').max(80),
  })
  .strict();
export type RegisterInput = z.infer<typeof registerSchema>;

export const loginSchema = z
  .object({
    email,
    // No policy checks on login: never reveal the rules, just reject empty/oversized input.
    password: z.string().min(1).max(128),
  })
  .strict();
export type LoginInput = z.infer<typeof loginSchema>;
