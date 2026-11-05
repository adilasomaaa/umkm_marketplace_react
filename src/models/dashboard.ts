import type { StatusPesanan } from "./pesanan";

export type DashboardAdmin = {
  data: {
    totalPendaftar: number;
    totalToko: number;
    totalUlasan: number;
    totalProduk: number;
  };
};

export type DashboardClient = {
  data: {
    totalProduk: number;
    totalPesanan: number;
    totalUlasan: number;
    totalPengguna: number;
  };
};

export type TrenHarian = { tanggal: string; jumlah: number };

export type RingkasanAdmin = {
  hari: number;
  bobot: { pesanan: number; ulasan: number };
  tokoTeraktif: {
    id: number;
    nama_toko: string;
    slug: string;
    logo: string | null;
    pesanan: number;
    ulasan: number;
    poin: number;
  }[];
  registrasi: {
    total: number;
    menunggu: number;
    diterima: number;
    ditolak: number;
    tren: TrenHarian[];
    terbaru: {
      id: number;
      nama_toko: string;
      nama_pemilik: string;
      email: string;
      createdAt: string;
      status: "menunggu" | "diterima" | "ditolak";
    }[];
  };
  pemesanan: {
    total: number;
    menunggu_pembayaran: number;
    dibayar: number;
    selesai: number;
    dibatalkan: number;
    pendapatan: number;
    tren: TrenHarian[];
    terbaru: {
      id: number;
      kode: string;
      createdAt: string;
      status: StatusPesanan;
      total: number;
      nama_toko: string;
      pembeli: string;
    }[];
  };
};
