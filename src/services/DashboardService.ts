import type { DashboardAdmin, DashboardClient, RingkasanAdmin } from "@/models";
import { http } from "../lib/fetcher";

export const dashboardService = {
  async dashboardClient() {
    return await http<DashboardClient>("dashboard/client", {
      method: "GET",
      auth: true,
    });
  },
  async ringkasanAdmin(hari: number) {
    const res = await http<{ data: RingkasanAdmin }>("dashboard/admin/ringkasan", {
      query: { hari },
    });
    return res.data;
  },
  async dashboardAdmin() {
    return await http<DashboardAdmin>("dashboard/admin", {
      method: "GET",
      auth: true,
    });
  },
};
