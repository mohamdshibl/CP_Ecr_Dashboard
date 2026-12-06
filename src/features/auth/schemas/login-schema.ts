import { z } from 'zod';

export const loginSchema = z.object({
  username: z.string().trim().min(1, 'Username is required.'),
  // Passwords are sent exactly as typed: no trimming.
  password: z.string().min(1, 'Password is required.'),
});

export type LoginFormInput = z.input<typeof loginSchema>;
export type LoginFormValues = z.output<typeof loginSchema>;

export const LOGIN_FIELDS = ['username', 'password'] as const satisfies readonly (keyof LoginFormValues)[];
