import { z } from "zod";

export const profileSchema = z.object({
  displayName: z.string().min(1, "Display name is required").max(120),
  bio: z.string().max(500).optional(),
  avatarUrl: z
    .string()
    .url("Must be a valid URL")
    .or(z.literal(""))
    .optional(),
});

export type ProfileFormValues = z.infer<typeof profileSchema>;

export interface NotificationPreferences {
  emailNotifications: boolean;
  securityAlerts: boolean;
  productUpdates: boolean;
}

export interface PasskeyItem {
  id: string;
  credentialId: string;
  name: string;
  createdAt: string;
}
