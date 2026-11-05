import { http } from "../lib/fetcher";
import type { PaginationMeta, Pesanan, StatistikPesanan, StatusPesanan } from "../models/pesanan";

type Paginated = { data: Pesanan[]; meta: PaginationMeta };
type DateRange = { dari?: string; sampai?: string; tokoId?: number };
type ListParams = { page?: number; limit?: number; status?: StatusPesanan; search?: string } & DateRange;

export const pesananService = {
  async create(payload: { keranjangIds: number[]; catatan?: string }) {
    const res = await http<{ data: Pesanan }>("pesanan", { method: "POST", body: payload, toast: false });
    return res.data;
  },

  async beliLangsung(payload: { produkId: number; quantiti: number; catatan?: string }) {
    const res = await http<{ data: Pesanan }>("pesanan/langsung", { method: "POST", body: payload, toast: false });
    return res.data;
  },

  mine(params?: ListParams) {
    return http<Paginated>("pesanan/saya", { query: params });
  },

  async mineByKode(kode: string) {
    const res = await http<{ data: Pesanan }>(`pesanan/saya/${encodeURIComponent(kode)}`);
    return res.data;
  },

  cancel(kode: string) {
    return http(`pesanan/saya/${encodeURIComponent(kode)}/batal`, { method: "PATCH" });
  },

  review(itemId: number, payload: { nilai: number; komentar?: string }) {
    return http(`pesanan/item/${itemId}/ulasan`, { method: "POST", body: payload });
  },

  // Pemilik toko
  forToko(params?: ListParams) {
    return http<Paginated>("pesanan/toko", { query: params });
  },

  async statistikToko(range?: DateRange) {
    const res = await http<{ data: StatistikPesanan }>("pesanan/toko/statistik", { query: range });
    return res.data;
  },

  // Admin platform (hanya baca; tokoId opsional)
  adminList(params?: ListParams) {
    return http<Paginated>("pesanan/admin", { query: params });
  },

  async adminStatistik(range?: DateRange) {
    const res = await http<{ data: StatistikPesanan }>("pesanan/admin/statistik", { query: range });
    return res.data;
  },

  updateStatus(id: number, status: StatusPesanan) {
    return http(`pesanan/toko/${id}/status`, { method: "PATCH", body: { status } });
  },
};
