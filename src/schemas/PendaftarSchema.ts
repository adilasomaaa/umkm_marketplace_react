import { z } from "zod";

export const pendaftarSchema = z.object({
  nama_pemilik: z.string(),
  nama_toko: z.string(),
  nib: z.string(),
  email: z.string().email(),
});

export type PendaftarSchema = z.infer<typeof pendaftarSchema>;

export const penolakanSchema = z.object({
  catatan: z
    .string()
    .trim()
    .min(10, "Catatan penolakan minimal 10 karakter")
    .max(1000, "Catatan penolakan maksimal 1000 karakter"),
});

export type PenolakanSchema = z.infer<typeof penolakanSchema>;
