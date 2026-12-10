import { z } from 'zod';

export const registerSchema = z.object({
    name: z.string().trim().min(2, "Name must contains at least 2 characters.").max(50, "Name is too long."),

    email: z.string().trim().email("Please enter a valid email address.").max(254).toLowerCase(),

    password: z.string().min(8, "Password must contains at least 8 characters.").refine(
        value => Buffer.byteLength(value, 'utf-8') <= 72,
        "Password is too long."
    )
});

export const loginSchema = z.object({
    email: z.string().trim().email("Please enter a valid email address.").max(254).toLowerCase(),

    password: z.string().min(1, "Please enter your password.").refine(
        value => Buffer.byteLength(value, 'utf-8') <= 72,
        "Password is too long."
    )
});