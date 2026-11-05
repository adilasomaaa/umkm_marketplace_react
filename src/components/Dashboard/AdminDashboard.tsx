import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Chip, Spinner, Tab, Tabs } from "@heroui/react";
import { ChevronRight, Trophy } from "lucide-react";
import SafeImage from "@/components/SafeImage";
import BarTren from "./BarTren";
import StatisticSection from "./StatisticSection";
import SwipePanel from "./SwipePanel";
import { assetUrl } from "@/lib/env";
import { currency_format } from "@/lib/number_format";
import { STATUS_PESANAN, formatTanggal } from "@/lib/pesanan";
import type { RingkasanAdmin } from "@/models/dashboard";
import type { StatusPesanan } from "@/models/pesanan";
import { dashboardService } from "@/services/DashboardService";

const PERIODE = [7, 30, 90];

const STATUS_PENDAFTAR = {
  menunggu: { label: "Menunggu", color: "warning" },
  diterima: { label: "Diterima", color: "success" },
  ditolak: { label: "Ditolak", color: "danger" },
} as const;

// Kelas ditulis utuh agar terdeteksi Tailwind (tidak bisa disusun dinamis).
const WARNA_ANGKA = {
  warning: "text-warning-600",
  success: "text-success-600",
  danger: "text-danger-600",
  primary: "text-primary-600",
} as const;

/** Kotak angka; bila `to` diisi, kotak menjadi link ke halaman terkait. */
const Angka = ({
  label,
  value,
  color,
  to,
}: {
  label: string;
  value: number | string;
  color?: keyof typeof WARNA_ANGKA;
  to?: string;
}) => {
  const body = (
    <>
      <p className="text-[11px] font-bold uppercase tracking-wider text-default-400">{label}</p>
      <p className={`text-xl font-extrabold ${color ? WARNA_ANGKA[color] : "text-default-900"}`}>{value}</p>
    </>
  );
  const cls = "block rounded-2xl bg-default-50 border border-default-100 p-3 text-left";
  return to ? (
    <Link to={to} className={`${cls} hover:border-success-300 hover:bg-success-50/40 transition-colors`}>
      {body}
    </Link>
  ) : (
    <div className={cls}>{body}</div>
  );
};

/** Baris daftar yang bisa diklik menuju halaman detail/kelola. */
const BarisLink = ({ to, children }: { to: string; children: React.ReactNode }) => (
  <li>
    <Link to={to} className="flex items-center gap-3 rounded-xl px-2 py-2 hover:bg-default-50 transition-colors">
      {children}
      <ChevronRight className="w-4 h-4 text-default-300 shrink-0" />
    </Link>
  </li>
);

const Kosong = ({ text }: { text: string }) => <p className="text-sm text-default-400 text-center py-10">{text}</p>;

const AdminDashboard = () => {
  const [hari, setHari] = useState(30);
  const [data, setData] = useState<RingkasanAdmin | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    setIsLoading(true);
    dashboardService
      .ringkasanAdmin(hari)
      .then(setData)
      .catch((e) => console.error(e))
      .finally(() => setIsLoading(false));
  }, [hari]);

  const maxPoin = Math.max(1, ...(data?.tokoTeraktif.map((t) => t.poin) ?? [1]));

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold">Dashboard</h1>
        <Tabs size="sm" aria-label="Periode data" selectedKey={String(hari)} onSelectionChange={(k) => setHari(Number(k))}>
          {PERIODE.map((p) => (
            <Tab key={String(p)} title={`${p} hari`} />
          ))}
        </Tabs>
      </div>

      <StatisticSection />

      {isLoading && !data ? (
        <div className="flex justify-center py-16">
          <Spinner color="success" />
        </div>
      ) : data ? (
        <div className={`flex flex-col gap-6 transition-opacity ${isLoading ? "opacity-60" : ""}`}>
          {/* ---------- Toko teraktif ---------- */}
          <SwipePanel
            title={
              <span className="flex items-center gap-2">
                <Trophy className="w-5 h-5 text-warning-500" /> Toko Teraktif
              </span>
            }
            subtitle={`${data.hari} hari terakhir · Poin = ${data.bobot.pesanan} per pesanan (tidak dibatalkan) + ${data.bobot.ulasan} per ulasan diterima`}
            slides={[
              {
                key: "data",
                label: "Data",
                content:
                  data.tokoTeraktif.length === 0 ? (
                    <Kosong text="Belum ada pesanan atau ulasan pada periode ini." />
                  ) : (
                    <ol className="flex flex-col">
                      {data.tokoTeraktif.map((t, i) => (
                        <BarisLink key={t.id} to={`/dashboard/manage-all-orders?tokoId=${t.id}`}>
                          <span className="w-6 text-center text-sm font-black text-default-400">{i + 1}</span>
                          <div className="w-10 h-10 rounded-xl overflow-hidden border border-default-100 bg-default-50 shrink-0">
                            <SafeImage alt={t.nama_toko} className="w-full h-full object-cover" src={assetUrl(t.logo)} fallbackType="toko" />
                          </div>
                          <div className="min-w-0 flex-grow">
                            <p className="font-semibold text-sm text-gray-800 truncate">{t.nama_toko}</p>
                            <p className="text-xs text-default-500">
                              {t.pesanan} pesanan · {t.ulasan} ulasan
                            </p>
                          </div>
                          <span className="text-sm font-extrabold text-success-600 shrink-0">{t.poin} poin</span>
                        </BarisLink>
                      ))}
                    </ol>
                  ),
              },
              {
                key: "grafik",
                label: "Grafik",
                content:
                  data.tokoTeraktif.length === 0 ? (
                    <Kosong text="Belum ada data untuk digambarkan." />
                  ) : (
                    <div className="flex flex-col gap-3">
                      <div className="flex gap-4 text-xs text-default-500">
                        <span className="flex items-center gap-1.5">
                          <span className="w-3 h-3 rounded-sm bg-success-500" /> Pesanan
                        </span>
                        <span className="flex items-center gap-1.5">
                          <span className="w-3 h-3 rounded-sm bg-warning-400" /> Ulasan
                        </span>
                      </div>
                      {data.tokoTeraktif.map((t) => (
                        <div key={t.id} className="grid grid-cols-[minmax(0,8rem)_1fr_auto] items-center gap-3">
                          <span className="text-xs font-medium text-gray-700 truncate">{t.nama_toko}</span>
                          <div
                            className="flex h-4 rounded-full bg-default-100 overflow-hidden"
                            role="img"
                            aria-label={`${t.nama_toko}: ${t.pesanan} pesanan, ${t.ulasan} ulasan`}
                          >
                            <div
                              className="h-full bg-success-500"
                              style={{ width: `${((t.pesanan * data.bobot.pesanan) / maxPoin) * 100}%` }}
                              title={`${t.pesanan} pesanan`}
                            />
                            <div
                              className="h-full bg-warning-400"
                              style={{ width: `${((t.ulasan * data.bobot.ulasan) / maxPoin) * 100}%` }}
                              title={`${t.ulasan} ulasan`}
                            />
                          </div>
                          <span className="text-xs font-bold text-gray-800 w-14 text-right">{t.poin} poin</span>
                        </div>
                      ))}
                    </div>
                  ),
              },
            ]}
          />

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* ---------- Registrasi toko ---------- */}
            <SwipePanel
              title="Registrasi Toko"
              subtitle={`${data.registrasi.total} pendaftar dalam ${data.hari} hari terakhir`}
              slides={[
                {
                  key: "data",
                  label: "Data",
                  content: (
                    <div className="flex flex-col gap-4">
                      <div className="grid grid-cols-3 gap-3">
                        {(Object.keys(STATUS_PENDAFTAR) as (keyof typeof STATUS_PENDAFTAR)[]).map((s) => (
                          <Angka
                            key={s}
                            label={STATUS_PENDAFTAR[s].label}
                            value={data.registrasi[s]}
                            color={STATUS_PENDAFTAR[s].color}
                            to="/dashboard/manage-register"
                          />
                        ))}
                      </div>
                      {data.registrasi.terbaru.length === 0 ? (
                        <Kosong text="Belum ada pendaftar pada periode ini." />
                      ) : (
                        <ul className="flex flex-col">
                          {data.registrasi.terbaru.map((r) => (
                            <BarisLink key={r.id} to={`/dashboard/manage-register?search=${encodeURIComponent(r.email)}`}>
                              <div className="min-w-0 flex-grow">
                                <p className="font-semibold text-sm text-gray-800 truncate">{r.nama_toko}</p>
                                <p className="text-xs text-default-500 truncate">
                                  {r.nama_pemilik} · {formatTanggal(r.createdAt)}
                                </p>
                              </div>
                              <Chip size="sm" variant="flat" color={STATUS_PENDAFTAR[r.status].color}>
                                {STATUS_PENDAFTAR[r.status].label}
                              </Chip>
                            </BarisLink>
                          ))}
                        </ul>
                      )}
                    </div>
                  ),
                },
                {
                  key: "grafik",
                  label: "Grafik",
                  content: <BarTren data={data.registrasi.tren} label="Pendaftar per hari" barClass="bg-primary-500" />,
                },
              ]}
            />

            {/* ---------- Pemesanan ---------- */}
            <SwipePanel
              title="Pemesanan"
              subtitle={`${data.pemesanan.total} pesanan · nilai transaksi ${currency_format(data.pemesanan.pendapatan)}`}
              slides={[
                {
                  key: "data",
                  label: "Data",
                  content: (
                    <div className="flex flex-col gap-4">
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                        {(Object.keys(STATUS_PESANAN) as StatusPesanan[]).map((s) => (
                          <Angka
                            key={s}
                            label={STATUS_PESANAN[s].label}
                            value={data.pemesanan[s]}
                            color={STATUS_PESANAN[s].color}
                            to={`/dashboard/manage-all-orders?status=${s}`}
                          />
                        ))}
                      </div>
                      {data.pemesanan.terbaru.length === 0 ? (
                        <Kosong text="Belum ada pesanan pada periode ini." />
                      ) : (
                        <ul className="flex flex-col">
                          {data.pemesanan.terbaru.map((p) => (
                            <BarisLink key={p.id} to={`/dashboard/manage-all-orders?search=${encodeURIComponent(p.kode)}`}>
                              <div className="min-w-0 flex-grow">
                                <p className="font-semibold text-sm text-gray-800 truncate">
                                  {p.nama_toko}
                                  <span className="font-mono text-xs text-default-400 ml-2">{p.kode}</span>
                                </p>
                                <p className="text-xs text-default-500 truncate">
                                  {p.pembeli} · {formatTanggal(p.createdAt)}
                                </p>
                              </div>
                              <div className="flex flex-col items-end gap-1 shrink-0">
                                <span className="text-sm font-bold text-gray-800">{currency_format(p.total)}</span>
                                <Chip size="sm" variant="flat" color={STATUS_PESANAN[p.status].color}>
                                  {STATUS_PESANAN[p.status].label}
                                </Chip>
                              </div>
                            </BarisLink>
                          ))}
                        </ul>
                      )}
                    </div>
                  ),
                },
                {
                  key: "grafik",
                  label: "Grafik",
                  content: <BarTren data={data.pemesanan.tren} label="Pesanan per hari" />,
                },
              ]}
            />
          </div>
        </div>
      ) : (
        <p className="text-sm text-default-400 text-center py-12">Gagal memuat data dashboard.</p>
      )}
    </div>
  );
};

export default AdminDashboard;
