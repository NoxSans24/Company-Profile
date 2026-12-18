import { z } from "zod";

const phoneRegex = /^[0-9+\-\s]{9,20}$/;

export const titipJualSchema = z.object({
  tujuan: z.enum(["jual", "sewa"], {
    required_error: "Pilih tujuan jual atau sewa.",
  }),
  tipe: z.string().min(1, "Pilih tipe properti."),
  lokasi: z
    .string()
    .trim()
    .min(2, "Masukkan lokasi properti minimal 2 karakter.")
    .max(150, "Lokasi maksimal 150 karakter."),
  nama: z
    .string()
    .trim()
    .min(2, "Masukkan nama lengkap minimal 2 karakter.")
    .max(120, "Nama maksimal 120 karakter."),
  whatsapp: z
    .string()
    .trim()
    .regex(phoneRegex, "Masukkan nomor WhatsApp yang valid (9-20 digit)."),
  catatan: z.string().max(1000, "Catatan maksimal 1000 karakter.").optional(),
  persetujuan: z.literal(true, {
    errorMap: () => ({
      message: "Centang persetujuan agar tim kami dapat menghubungi Anda.",
    }),
  }),
  website: z.string().optional(),
});

export type TitipJualFormValues = z.infer<typeof titipJualSchema>;

export const surveiSchema = z.object({
  nama: z
    .string()
    .trim()
    .min(2, "Masukkan nama lengkap minimal 2 karakter.")
    .max(120, "Nama maksimal 120 karakter."),
  whatsapp: z
    .string()
    .trim()
    .regex(phoneRegex, "Masukkan nomor WhatsApp yang valid (9-20 digit)."),
  catatan: z.string().max(1000, "Catatan maksimal 1000 karakter.").optional(),
  persetujuan: z.literal(true, {
    errorMap: () => ({
      message: "Centang persetujuan agar tim kami dapat menghubungi Anda.",
    }),
  }),
  website: z.string().optional(),
});

export type SurveiFormValues = z.infer<typeof surveiSchema>;
