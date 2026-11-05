import { z } from "zod";

export const akunSchema = z.object({
  nama: z.string().trim().min(1, "Nama tidak boleh kosong").max(100, "Nama maksimal 100 karakter"),
});
export type AkunSchema = z.infer<typeof akunSchema>;

export const passwordSchema = z
  .object({
    currentPassword: z.string().min(1, "Password saat ini wajib diisi"),
    newPassword: z
      .string()
      .min(8, "Password baru minimal 8 karakter")
      .max(72, "Password baru maksimal 72 karakter"),
    confirmPassword: z.string().min(1, "Ulangi password baru"),
  })
  .refine((v) => v.newPassword === v.confirmPassword, {
    path: ["confirmPassword"],
    message: "Konfirmasi password tidak sama",
  })
  .refine((v) => v.newPassword !== v.currentPassword, {
    path: ["newPassword"],
    message: "Password baru harus berbeda dari password saat ini",
  });
export type PasswordSchema = z.infer<typeof passwordSchema>;
