import { z } from 'zod';
import { subjects } from './data';

export const contactSchema = z.object({
  name: z.string().trim().min(2, 'Indiquez votre nom').max(120),
  email: z.string().trim().email('Adresse courriel invalide').max(200),
  subject: z.union([z.enum(subjects), z.literal('')]).default(''),
  message: z.string().trim().min(10, 'Message trop court (10 caractères minimum)').max(5000),
  // Champ piège invisible pour les robots : doit rester vide.
  website: z.string().max(0).optional().default(''),
});

export type ContactInput = z.infer<typeof contactSchema>;
