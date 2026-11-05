import { http } from "../lib/fetcher";

export const keranjangService = {
  add(payload: { produkId: number; quantiti: number }) {
    return http<{ message: string; data: any }>("keranjang", { method: "POST", body: payload });
  },

  index() {
    return http<any[]>("keranjang");
  },

  update(id: number, payload: { quantiti: number }) {
    return http<any>(`keranjang/${id}`, { method: "PATCH", body: payload, toast: false });
  },

  delete(id: number) {
    return http<any>(`keranjang/${id}`, { method: "DELETE" });
  },
};
