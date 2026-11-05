import type { Pesanan, StatusPesanan } from "@/models/pesanan";
import { currency_format } from "./number_format";

export const STATUS_PESANAN: Record<StatusPesanan, { label: string; color: "warning" | "primary" | "success" | "danger" }> = {
  menunggu_pembayaran: { label: "Menunggu Pembayaran", color: "warning" },
  dibayar: { label: "Dibayar", color: "primary" },
  selesai: { label: "Selesai", color: "success" },
  dibatalkan: { label: "Dibatalkan", color: "danger" },
};

const formatPhoneNumber = (num: string) => {
  const cleaned = num.replace(/\D/g, "");
  return cleaned.startsWith("0") ? "62" + cleaned.slice(1) : cleaned;
};

export function waLink(nomorHp: string, message: string) {
  return `https://wa.me/${formatPhoneNumber(nomorHp)}?text=${encodeURIComponent(message)}`;
}

/** Link wa.me ke admin toko berisi rincian pesanan; null jika toko belum punya nomor HP. */
export function buildWhatsappUrl(pesanan: Pesanan) {
  if (!pesanan.toko.nomor_hp) return null;

  let message = `Halo *${pesanan.toko.nama_toko}*,\nSaya ingin melakukan pembayaran untuk pesanan *${pesanan.kode}* melalui InBiz:\n\n*Daftar Pesanan:*\n`;
  pesanan.items.forEach((item, i) => {
    message += `${i + 1}. *${item.nama_produk}* (x${item.quantiti}) - ${currency_format(item.subtotal)}\n`;
  });
  message += `\n*Total Pembayaran:* *${currency_format(pesanan.total)}*\n`;
  if (pesanan.catatan) message += `\n*Catatan:* ${pesanan.catatan}\n`;
  message += `\nMohon info cara pembayarannya. Terima kasih!`;

  return waLink(pesanan.toko.nomor_hp, message);
}

/**
 * Arahkan tab yang sudah dibuka saat klik (agar tidak diblokir popup blocker) ke WhatsApp toko.
 * Pola pakai: `const tab = window.open('', '_blank')` sebelum await, lalu panggil ini setelah pesanan dibuat.
 */
export function bukaWhatsapp(tab: Window | null, pesanan: Pesanan) {
  const waUrl = buildWhatsappUrl(pesanan);
  if (!waUrl) return tab?.close();
  if (tab) tab.location.href = waUrl;
  else window.open(waUrl, "_blank");
}

export function formatTanggal(iso: string) {
  return new Date(iso).toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short" });
}
