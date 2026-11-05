import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Button, Card, CardBody, CardHeader, Chip, Divider, Spinner } from "@heroui/react";
import { Clock, Receipt } from "lucide-react";
import { currency_format } from "@/lib/number_format";
import { STATUS_PESANAN, formatTanggal } from "@/lib/pesanan";
import type { Pesanan, StatusPesanan } from "@/models/pesanan";
import { pesananService } from "@/services/PesananService";

const LIMIT = 5;

type ListProps = {
  title: string;
  icon: React.ReactNode;
  status?: StatusPesanan;
  emptyText: string;
};

const PesananList = ({ title, icon, status, emptyText }: ListProps) => {
  const [data, setData] = useState<Pesanan[]>([]);
  const [total, setTotal] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    pesananService
      .forToko({ page: 1, limit: LIMIT, status })
      .then((res) => {
        setData(res.data);
        setTotal(res.meta.totalData);
      })
      .catch((e) => console.error(e))
      .finally(() => setIsLoading(false));
  }, [status]);

  const lihatSemua = `/dashboard/manage-orders${status ? `?status=${status}` : ""}`;

  return (
    <Card className="shadow-sm border border-default-100 text-left">
      <CardHeader className="flex items-center gap-2">
        {icon}
        <h3 className="text-lg font-extrabold text-gray-900 tracking-tight">{title}</h3>
        {status && total > 0 && (
          <Chip size="sm" color={STATUS_PESANAN[status].color} variant="flat">
            {total}
          </Chip>
        )}
        <Button as={Link} to={lihatSemua} size="sm" variant="light" color="success" className="ml-auto font-semibold">
          Lihat semua
        </Button>
      </CardHeader>
      <Divider />
      <CardBody className="p-2">
        {isLoading ? (
          <div className="flex justify-center py-8">
            <Spinner size="sm" color="success" />
          </div>
        ) : data.length === 0 ? (
          <p className="text-sm text-default-400 text-center py-8">{emptyText}</p>
        ) : (
          <ul className="flex flex-col">
            {data.map((p) => (
              <li key={p.id}>
                <Link
                  to={`/dashboard/manage-orders?search=${encodeURIComponent(p.kode)}`}
                  className="flex items-center gap-3 rounded-xl px-3 py-2.5 hover:bg-default-50"
                >
                  <div className="min-w-0 flex-grow">
                    <p className="text-sm font-semibold text-gray-800 truncate">
                      {p.user?.username ?? "-"}
                      <span className="font-mono text-xs text-default-400 ml-2">{p.kode}</span>
                    </p>
                    <p className="text-xs text-default-500 truncate">
                      {formatTanggal(p.createdAt)} · {p.items.length} produk
                      {p.user?.nomor_hp ? ` · ${p.user.nomor_hp}` : ""}
                    </p>
                  </div>
                  <div className="flex flex-col items-end gap-1 shrink-0">
                    <span className="text-sm font-bold text-gray-800">{currency_format(p.total)}</span>
                    {!status && (
                      <Chip size="sm" variant="flat" color={STATUS_PESANAN[p.status].color}>
                        {STATUS_PESANAN[p.status].label}
                      </Chip>
                    )}
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </CardBody>
    </Card>
  );
};

const PesananOverview = () => (
  <div className="flex flex-col gap-6">
    <PesananList
      title="Pesanan Terbaru"
      icon={<Receipt className="w-5 h-5 text-success-600" />}
      emptyText="Belum ada pesanan."
    />
    <PesananList
      title="Menunggu Pembayaran"
      icon={<Clock className="w-5 h-5 text-warning-500" />}
      status="menunggu_pembayaran"
      emptyText="Tidak ada pesanan yang menunggu pembayaran."
    />
  </div>
);

export default PesananOverview;
