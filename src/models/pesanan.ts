export type StatusPesanan = "menunggu_pembayaran" | "dibayar" | "selesai" | "dibatalkan";

export type PesananItem = {
  id: number;
  produkId: number | null;
  nama_produk: string;
  thumbnail: string | null;
  harga: number;
  quantiti: number;
  subtotal: number;
  produk: { slug: string } | null;
  ulasan: {
    id: number;
    nilai: number;
    komentar: string | null;
    status: "menunggu" | "terima" | "tolak";
    balasan: string | null;
  } | null;
};

export type Pesanan = {
  id: number;
  kode: string;
  total: number;
  catatan: string | null;
  status: StatusPesanan;
  createdAt: string;
  updatedAt: string;
  toko: { id: number; nama_toko: string; slug: string; nomor_hp: string | null; logo: string | null };
  items: PesananItem[];
  user?: { username: string; email: string; photo: string | null; nomor_hp: string | null };
};

export type PaginationMeta = { page: number; limit: number; totalData: number; totalPages: number };

export type StatistikPesanan = Record<StatusPesanan, number> & {
  total: number;
  pendapatan: number;
  pendapatanHariIni: number;
};
