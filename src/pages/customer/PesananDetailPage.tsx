import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Button, Card, CardBody, Chip, Divider, Spinner, Textarea } from '@heroui/react';
import { ArrowLeft, MessageCircle, Star, Store, XCircle } from 'lucide-react';
import SafeImage from '@/components/SafeImage';
import RatingInput from '@/components/Landing/RatingInput';
import ConfirmationModal from '@/components/Dashboard/ConfirmationModal';
import { assetUrl } from '@/lib/env';
import { currency_format } from '@/lib/number_format';
import { STATUS_PESANAN, buildWhatsappUrl, formatTanggal } from '@/lib/pesanan';
import type { Pesanan, PesananItem } from '@/models/pesanan';
import { pesananService } from '@/services/PesananService';

const STATUS_ULASAN = {
  menunggu: 'Menunggu persetujuan toko',
  terima: 'Ditampilkan',
  tolak: 'Ditolak toko',
} as const;

const UlasanForm = ({ item, onDone }: { item: PesananItem; onDone: () => void }) => {
  const [nilai, setNilai] = useState(0);
  const [komentar, setKomentar] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const submit = async () => {
    setIsSubmitting(true);
    try {
      await pesananService.review(item.id, { nilai, komentar: komentar.trim() || undefined });
      onDone();
    } catch {
      // toast sudah ditampilkan oleh fetcher
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex flex-col gap-2 bg-default-50 rounded-xl p-3">
      <div className="flex items-center justify-between">
        <span className="text-xs text-default-500">Beri rating</span>
        <RatingInput onRatingChange={setNilai} />
      </div>
      <Textarea size="sm" placeholder="Bagaimana produknya? (opsional)" value={komentar} onValueChange={setKomentar} maxLength={1000} />
      <Button size="sm" color="success" className="self-end text-white font-semibold" isDisabled={nilai === 0} isLoading={isSubmitting} onPress={submit}>
        Kirim Ulasan
      </Button>
    </div>
  );
};

const PesananDetailPage = () => {
  const { kode = '' } = useParams();
  const [pesanan, setPesanan] = useState<Pesanan | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [confirmCancel, setConfirmCancel] = useState(false);

  const load = useCallback(async () => {
    try {
      setPesanan(await pesananService.mineByKode(kode));
    } catch {
      setNotFound(true);
    } finally {
      setIsLoading(false);
    }
  }, [kode]);

  useEffect(() => {
    load();
  }, [load]);

  if (isLoading) {
    return (
      <div className="flex justify-center py-24">
        <Spinner color="success" />
      </div>
    );
  }

  if (notFound || !pesanan) {
    return (
      <div className="text-center py-24 text-default-500">
        Pesanan tidak ditemukan.{' '}
        <Link to="/pesanan" className="text-success-600 font-semibold">
          Kembali ke Pesanan Saya
        </Link>
      </div>
    );
  }

  const status = STATUS_PESANAN[pesanan.status];
  const waUrl = buildWhatsappUrl(pesanan);

  return (
    <div className="mx-auto px-4 sm:px-6 lg:px-8 max-w-4xl py-8 flex flex-col gap-6 text-left">
      <div>
        <Button as={Link} to="/pesanan" variant="light" size="sm" className="text-default-500 font-bold pl-0 gap-1" startContent={<ArrowLeft className="w-4 h-4" />}>
          Pesanan Saya
        </Button>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <h1 className="text-xl sm:text-2xl font-extrabold text-gray-900 tracking-tight">{pesanan.kode}</h1>
        <Chip color={status.color} variant="flat">
          {status.label}
        </Chip>
        <span className="text-sm text-default-500 w-full sm:w-auto sm:ml-auto">{formatTanggal(pesanan.createdAt)}</span>
      </div>

      {pesanan.status === 'menunggu_pembayaran' && (
        <Card className="border border-warning-200 bg-warning-50 shadow-none" radius="lg">
          <CardBody className="p-4 text-sm text-warning-800">
            Selesaikan pembayaran dengan menghubungi toko melalui WhatsApp. Status akan diperbarui oleh toko setelah pembayaran diterima.
          </CardBody>
        </Card>
      )}

      <Card className="border border-default-100 shadow-sm" radius="lg">
        <CardBody className="p-5 flex flex-col gap-4">
          <Link to={`/${pesanan.toko.slug}`} className="flex items-center gap-2 font-bold text-gray-800 hover:text-success-600">
            <Store className="w-5 h-5 text-success-600" />
            {pesanan.toko.nama_toko}
          </Link>
          <Divider />

          {pesanan.items.map((item) => (
            <div key={item.id} className="flex flex-col gap-3">
              <div className="flex gap-4 items-center">
                <div className="w-16 h-16 bg-default-50 rounded-xl overflow-hidden flex-shrink-0 border border-default-100">
                  <SafeImage
                    alt={item.nama_produk}
                    className="w-full h-full object-cover"
                    src={assetUrl(item.thumbnail)}
                    fallbackType="produk"
                  />
                </div>
                <div className="flex-grow min-w-0">
                  {item.produk ? (
                    <Link to={`/${pesanan.toko.slug}/${item.produk.slug}`} className="font-bold text-gray-800 text-sm truncate block hover:text-success-600">
                      {item.nama_produk}
                    </Link>
                  ) : (
                    <p className="font-bold text-gray-800 text-sm truncate">{item.nama_produk}</p>
                  )}
                  <p className="text-xs text-default-500 mt-0.5">
                    {item.quantiti}x {currency_format(item.harga)}
                  </p>
                </div>
                <span className="font-extrabold text-sm text-gray-800">{currency_format(item.subtotal)}</span>
              </div>

              {pesanan.status === 'selesai' &&
                (item.ulasan ? (
                  <div className="bg-default-50 rounded-xl p-3 text-sm flex flex-col gap-1">
                    <div className="flex items-center gap-1">
                      {Array.from({ length: 5 }, (_, i) => (
                        <Star key={i} className={`w-4 h-4 ${i < item.ulasan!.nilai ? 'fill-warning-400 text-warning-400' : 'text-default-300'}`} />
                      ))}
                      <span className="ml-auto text-xs text-default-500">{STATUS_ULASAN[item.ulasan.status]}</span>
                    </div>
                    {item.ulasan.komentar && <p className="text-default-700">{item.ulasan.komentar}</p>}
                    {item.ulasan.balasan && (
                      <p className="text-xs text-default-500 border-l-2 border-success-300 pl-2">Balasan toko: {item.ulasan.balasan}</p>
                    )}
                  </div>
                ) : item.produkId ? (
                  <UlasanForm item={item} onDone={load} />
                ) : null)}
            </div>
          ))}

          {pesanan.catatan && (
            <>
              <Divider />
              <div className="text-sm">
                <p className="font-semibold text-gray-800">Catatan</p>
                <p className="text-default-600 whitespace-pre-line">{pesanan.catatan}</p>
              </div>
            </>
          )}

          <Divider />
          <div className="flex justify-between items-center">
            <span className="font-bold text-gray-800">Total</span>
            <span className="font-extrabold text-lg text-success-600">{currency_format(pesanan.total)}</span>
          </div>
        </CardBody>
      </Card>

      <div className="flex flex-col sm:flex-row gap-3 sm:justify-end">
        {pesanan.status === 'menunggu_pembayaran' && (
          <Button color="danger" variant="flat" startContent={<XCircle className="w-4 h-4" />} onPress={() => setConfirmCancel(true)}>
            Batalkan Pesanan
          </Button>
        )}
        {waUrl && pesanan.status !== 'dibatalkan' && (
          <Button as="a" href={waUrl} target="_blank" rel="noopener noreferrer" color="success" className="text-white font-bold" startContent={<MessageCircle className="w-4 h-4" />}>
            Hubungi Toko via WhatsApp
          </Button>
        )}
      </div>

      <ConfirmationModal
        isOpen={confirmCancel}
        onClose={() => setConfirmCancel(false)}
        action={pesananService.cancel}
        payload={pesanan.kode}
        onSuccess={load}
        title="Batalkan pesanan?"
        description={`Pesanan ${pesanan.kode} akan dibatalkan dan tidak bisa dikembalikan.`}
        confirmText="Ya, Batalkan"
        confirmColor="danger"
        icon={<XCircle className="w-6 h-6 text-danger-500" />}
      />
    </div>
  );
};

export default PesananDetailPage;
