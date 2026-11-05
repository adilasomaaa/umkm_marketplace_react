import { useEffect, useState } from "react";
import { Ban, CheckCircle2, Clock, Wallet, BadgeCheck, CalendarCheck } from "lucide-react";
import { Card, CardBody } from "@heroui/react";
import StatisticCard from "./StatisticCard";
import { currency_format } from "@/lib/number_format";
import type { StatistikPesanan } from "@/models/pesanan";
import { pesananService } from "@/services/PesananService";

/** Ringkasan pesanan toko; `refreshKey` diubah oleh induk untuk memuat ulang (mis. setelah update status). */
type Props = { refreshKey?: number; dari?: string; sampai?: string; admin?: boolean; tokoId?: number };

const PesananStatistik = ({ refreshKey = 0, dari, sampai, admin = false, tokoId }: Props) => {
  const [stat, setStat] = useState<StatistikPesanan | null>(null);

  useEffect(() => {
    const request = admin
      ? pesananService.adminStatistik({ dari, sampai, tokoId })
      : pesananService.statistikToko({ dari, sampai });
    request.then(setStat).catch((e) => console.error(e));
  }, [refreshKey, dari, sampai, admin, tokoId]);

  const val = (n?: number) => (stat ? n ?? 0 : "-");

  const rupiah = (n?: number) => (stat ? currency_format(n ?? 0) : "-");

  // Desktop: kartu pendapatan 2x2 di kiri, empat kartu status membentuk grid 2x2 di kanan.
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      <Card className="sm:col-span-2 lg:row-span-2 border border-default-200 shadow-sm bg-gradient-to-br from-success-50 to-white">
        <CardBody className="p-6 flex flex-col justify-between gap-6 text-left">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-success-100 text-success-600 flex items-center justify-center shrink-0">
              <Wallet className="w-6 h-6" />
            </div>
            <span className="text-xs font-bold uppercase tracking-wider text-default-500">Pendapatan Keseluruhan</span>
          </div>
          <span className="text-4xl lg:text-5xl font-black text-default-900 tracking-tight break-words">
            {rupiah(stat?.pendapatan)}
          </span>
          <div className="flex items-center gap-3 rounded-2xl bg-white border border-default-100 p-4">
            <div className="w-10 h-10 rounded-xl bg-primary-50 text-primary-600 flex items-center justify-center shrink-0">
              <CalendarCheck className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-bold uppercase tracking-wider text-default-400">Pendapatan Hari Ini</p>
              <p className="text-xl font-extrabold text-default-900 break-words">{rupiah(stat?.pendapatanHariIni)}</p>
            </div>
          </div>
        </CardBody>
      </Card>

      <StatisticCard title="Menunggu Pembayaran" total={val(stat?.menunggu_pembayaran)} icon={<Clock className="w-6 h-6" />} color="warning" />
      <StatisticCard title="Dibayar" total={val(stat?.dibayar)} icon={<BadgeCheck className="w-6 h-6" />} color="primary" />
      <StatisticCard title="Selesai" total={val(stat?.selesai)} icon={<CheckCircle2 className="w-6 h-6" />} color="success" />
      <StatisticCard title="Dibatalkan" total={val(stat?.dibatalkan)} icon={<Ban className="w-6 h-6" />} color="danger" />
    </div>
  );
};

export default PesananStatistik;
