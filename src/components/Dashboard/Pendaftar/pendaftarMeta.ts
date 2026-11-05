import { CheckCircle2, Clock3, XCircle } from "lucide-react";
import type { Pendaftar } from "@/models";

export const STATUS_META = {
  menunggu: { label: "Menunggu", color: "warning", dot: "bg-warning", soft: "bg-warning-100 text-warning", icon: Clock3 },
  diterima: { label: "Diterima", color: "success", dot: "bg-success", soft: "bg-success-100 text-success", icon: CheckCircle2 },
  ditolak: { label: "Ditolak", color: "danger", dot: "bg-danger", soft: "bg-danger-100 text-danger", icon: XCircle },
} as const satisfies Record<
  Pendaftar["status"],
  { label: string; color: "warning" | "success" | "danger"; dot: string; soft: string; icon: typeof Clock3 }
>;

export const formatTanggal = (value: string, withTime = false) =>
  new Date(value).toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    ...(withTime ? { hour: "2-digit", minute: "2-digit" } : {}),
    timeZone: "Asia/Jakarta",
  });

/** Sama dengan backend: NIB + tanggal pendaftaran (DDMMYYYY, WIB). */
export const passwordAwal = (item: Pick<Pendaftar, "nib" | "createdAt">) => {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Jakarta",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).formatToParts(new Date(item.createdAt));
  const get = (type: string) => parts.find((p) => p.type === type)!.value;
  return `${item.nib.trim()}${get("day")}${get("month")}${get("year")}`;
};

export const inisial = (nama: string) =>
  nama
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join("");
