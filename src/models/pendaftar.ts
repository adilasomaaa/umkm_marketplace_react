export type Pendaftar = {
  id: number;
  nama_pemilik: string;
  nama_toko: string;
  nib: string;
  email: string;
  status: "menunggu" | "diterima" | "ditolak";
  catatan: string | null;
  createdAt: string;
  updatedAt: string;
};

export type PendaftarUpdatePayload =
  | { status: "diterima" }
  | { status: "ditolak"; catatan: string };

export type PendaftarCreatePayload = {
  nama_pemilik: string;
  nama_toko: string;
  nib: string;
  email: string;
};

export interface PaginatedPendaftarResponse {
  data: Pendaftar[];
  meta: {
    page: number;
    limit: number;
    totalData: number;
    totalPages: number;
  };
}
