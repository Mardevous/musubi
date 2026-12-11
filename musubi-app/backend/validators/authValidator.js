import { z } from "zod";

export const registerSchema = z.object({

    firstName: z.string()
        .trim()
        .min(2, "Le prénom doit contenir au moins 2 caractères")
        .max(80),

    lastName: z.string()
        .trim()
        .min(2, "Le nom doit contenir au moins 2 caractères")
        .max(80),

    email: z.string()
        .trim()
        .toLowerCase()
        .max(254)
        .email("Adresse mail invalide")

}).strict();

export const emailSchema = registerSchema.pick({ email: true });

export const activateAccountSchema = z.object({

    token: z.string()
        .regex(/^[a-f0-9]{64}$/, "Jeton invalide"),

    password: z.string()
        .min(15, "Le mot de passe doit contenir au moins 15 caractères")
        .refine(
            password => Buffer.byteLength(password, "utf8") <= 72,
            "Le mot de passe dépasse la longueur autorisée"
        ),

    confirmPassword: z.string()

}).strict().refine(

    data => data.password === data.confirmPassword,

    {
        message: "Les mots de passe ne correspondent pas",
        path: ["confirmPassword"]
    }

);

export const loginSchema = z.object({

    email: z.string()
        .trim()
        .toLowerCase()
        .max(254)
        .email("Adresse mail invalide"),

    password: z.string()
        .min(1, "Le mot de passe est obligatoire")
        .refine(
            password => Buffer.byteLength(password, "utf8") <= 72,
            "Mot de passe invalide"
        )

}).strict();
