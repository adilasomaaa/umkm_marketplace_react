import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Card, CardBody, Chip, Pagination, Spinner, Tab, Tabs } from '@heroui/react';
import { Receipt, Store } from 'lucide-react';
import SafeImage from '@/components/SafeImage';
import { assetUrl } from '@/lib/env';
import { currency_format } from '@/lib/number_format';
import { STATUS_PESANAN, formatTanggal } from '@/lib/pesanan';
import type { PaginationMeta, Pesanan, StatusPesanan } from '@/models/pesanan';
import { pesananService } from '@/services/PesananService';

const TABS: { key: 'semua' | StatusPesanan; label: string }[] = [
  { key: 'semua', label: 'Semua' },
  ...(Object.keys(STATUS_PESANAN) as StatusPesanan[]).map((key) => ({ key, label: STATUS_PESANAN[key].label })),
];

const PesananPage = () => {
  const [status, setStatus] = useState<'semua' | StatusPesanan>('semua');
  const [page, setPage] = useState(1);
  const [data, setData] = useState<Pesanan[]>([]);
  const [meta, setMeta] = useState<PaginationMeta | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    setIsLoading(true);
    pesananService
      .mine({ page, limit: 10, status: status === 'semua' ? undefined : status })
      .then((res) => {
        setData(res.data);
        setMeta(res.meta);
      })
      .catch((e) => console.error(e))
      .finally(() => setIsLoading(false));
  }, [status, page]);

  return (
    <div className="mx-auto px-4 sm:px-6 lg:px-8 max-w-4xl py-8 flex flex-col gap-6 text-left">
      <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight">Pesanan Saya</h1>

      <Tabs
        aria-label="Filter status pesanan"
        color="success"
        variant="underlined"
        selectedKey={status}
        onSelectionChange={(key) => {
          setStatus(key as typeof status);
          setPage(1);
        }}
        classNames={{ tabList: 'overflow-x-auto' }}
      >
        {TABS.map((t) => (
          <Tab key={t.key} title={t.label} />
        ))}
      </Tabs>

      {isLoading ? (
        <div className="flex justify-center py-16">
          <Spinner color="success" />
        </div>
      ) : data.length === 0 ? (
        <div className="text-center py-16 text-default-500">
          <Receipt className="w-10 h-10 mx-auto mb-3 text-default-300" />
          Belum ada pesanan.
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {data.map((p) => {
            const first = p.items[0];
            const status = STATUS_PESANAN[p.status];
            return (
              <Card key={p.id} as={Link} to={`/pesanan/${p.kode}`} isPressable className="border border-default-100 shadow-sm" radius="lg">
                <CardBody className="p-4 flex flex-col gap-3">
                  <div className="flex items-center gap-2 text-sm">
                    <Store className="w-4 h-4 text-success-600" />
                    <span className="font-bold text-gray-800 truncate">{p.toko.nama_toko}</span>
                    <span className="text-default-400 hidden sm:inline">· {formatTanggal(p.createdAt)}</span>
                    <Chip size="sm" color={status.color} variant="flat" className="ml-auto">
                      {status.label}
                    </Chip>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-14 h-14 bg-default-50 rounded-xl overflow-hidden flex-shrink-0 border border-default-100">
                      <SafeImage
                        alt={first?.nama_produk}
                        className="w-full h-full object-cover"
                        src={first?.thumbnail ? assetUrl(first.thumbnail) : undefined}
                        fallbackType="produk"
                      />
                    </div>
                    <div className="min-w-0 flex-grow">
                      <p className="font-semibold text-sm text-gray-800 truncate">{first?.nama_produk}</p>
                      <p className="text-xs text-default-500">
                        {p.items.length > 1 ? `+${p.items.length - 1} produk lainnya · ` : ''}
                        {p.kode}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-default-500">Total</p>
                      <p className="font-extrabold text-success-600">{currency_format(p.total)}</p>
                    </div>
                  </div>
                </CardBody>
              </Card>
            );
          })}
        </div>
      )}

      {meta && meta.totalPages > 1 && (
        <div className="flex justify-center">
          <Pagination showControls page={page} total={meta.totalPages} onChange={setPage} color="success" />
        </div>
      )}
    </div>
  );
};

export default PesananPage;
