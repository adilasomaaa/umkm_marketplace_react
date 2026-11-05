import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  Button,
  Chip,
  Input,
  Modal,
  ModalBody,
  ModalContent,
  ModalFooter,
  ModalHeader,
  Pagination,
  Select,
  SelectItem,
  Table,
  TableBody,
  TableCell,
  TableColumn,
  TableHeader,
  TableRow,
  User,
} from "@heroui/react";
import { MessageCircle, SearchIcon } from "lucide-react";
import DashboardBreadcrumbs from "@/components/Dashboard/Breadcrumbs";
import PesananStatistik from "@/components/Dashboard/PesananStatistik";
import { currency_format } from "@/lib/number_format";
import { STATUS_PESANAN, formatTanggal, waLink } from "@/lib/pesanan";
import type { PaginationMeta, Pesanan, StatusPesanan } from "@/models/pesanan";
import { pesananService } from "@/services/PesananService";
import { tokoService } from "@/services/TokoService";

// Aksi yang tersedia per status (status hanya maju).
const AKSI: Record<StatusPesanan, { to: StatusPesanan; label: string; color: "primary" | "success" | "danger" }[]> = {
  menunggu_pembayaran: [
    { to: "dibatalkan", label: "Batalkan", color: "danger" },
    { to: "dibayar", label: "Tandai Dibayar", color: "primary" },
  ],
  dibayar: [
    { to: "dibatalkan", label: "Batalkan", color: "danger" },
    { to: "selesai", label: "Tandai Selesai", color: "success" },
  ],
  selesai: [],
  dibatalkan: [],
};

type TokoOption = { id: number; nama_toko: string };

/** mode "toko": pemilik toko (bisa ubah status). mode "admin": semua toko, hanya baca, bisa difilter per toko. */
const ManagePesanan = ({ mode = "toko" }: { mode?: "toko" | "admin" }) => {
  const isAdmin = mode === "admin";
  const [params] = useSearchParams();
  const [tokoId, setTokoId] = useState(isAdmin ? params.get("tokoId") ?? "" : "");
  const [tokoList, setTokoList] = useState<TokoOption[]>([]);
  const [data, setData] = useState<Pesanan[]>([]);
  const [meta, setMeta] = useState<PaginationMeta | null>(null);
  const [page, setPage] = useState(1);
  // Filter awal bisa datang dari link overview (?status=...&search=...).
  const initialStatus = params.get("status");
  const [status, setStatus] = useState<StatusPesanan | "">(
    initialStatus && initialStatus in STATUS_PESANAN ? (initialStatus as StatusPesanan) : ""
  );
  const [search, setSearch] = useState(params.get("search") ?? "");
  const [dari, setDari] = useState("");
  const [sampai, setSampai] = useState("");
  const rentangTerbalik = !!dari && !!sampai && dari > sampai;
  const [isLoading, setIsLoading] = useState(true);
  const [selected, setSelected] = useState<Pesanan | null>(null);
  const [updating, setUpdating] = useState<StatusPesanan | null>(null);
  const [statKey, setStatKey] = useState(0);

  useEffect(() => {
    if (!isAdmin) return;
    tokoService
      .index({ page: 1, limit: 100 })
      .then((res) => setTokoList(res.data.map((t: TokoOption) => ({ id: t.id, nama_toko: t.nama_toko }))))
      .catch((e) => console.error(e));
  }, [isAdmin]);

  const load = useCallback(async () => {
    if (rentangTerbalik) return; // tunggu pengguna memperbaiki rentang
    setIsLoading(true);
    try {
      const query = {
        page,
        limit: 10,
        status: status || undefined,
        search: search.trim() || undefined,
        dari: dari || undefined,
        sampai: sampai || undefined,
      };
      const res = isAdmin
        ? await pesananService.adminList({ ...query, tokoId: tokoId ? Number(tokoId) : undefined })
        : await pesananService.forToko(query);
      setData(res.data);
      setMeta(res.meta);
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  }, [page, status, search, dari, sampai, rentangTerbalik, isAdmin, tokoId]);

  useEffect(() => {
    const t = setTimeout(load, 300);
    return () => clearTimeout(t);
  }, [load]);

  const handleUpdate = async (to: StatusPesanan) => {
    if (!selected) return;
    setUpdating(to);
    try {
      await pesananService.updateStatus(selected.id, to);
      setSelected(null);
      setStatKey((k) => k + 1);
      await load();
    } catch {
      // toast sudah ditampilkan oleh fetcher
    } finally {
      setUpdating(null);
    }
  };

  return (
    <div>
      <DashboardBreadcrumbs />
      <h1 className="text-2xl font-semibold my-4">{isAdmin ? "Pesanan Semua Toko" : "Kelola Pesanan"}</h1>

      <PesananStatistik admin={isAdmin} tokoId={tokoId ? Number(tokoId) : undefined} refreshKey={statKey} dari={rentangTerbalik ? undefined : dari || undefined} sampai={rentangTerbalik ? undefined : sampai || undefined} />

      <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-3 mb-4">
        <Input
          isClearable
          className="sm:max-w-xs"
          placeholder="Cari kode pesanan..."
          startContent={<SearchIcon size={16} />}
          value={search}
          onValueChange={(v) => {
            setSearch(v);
            setPage(1);
          }}
        />
        {isAdmin && (
          <Select
            aria-label="Filter toko"
            className="sm:max-w-xs"
            placeholder="Semua toko"
            items={tokoList}
            selectedKeys={tokoId ? [tokoId] : []}
            onSelectionChange={(keys) => {
              setTokoId((Array.from(keys)[0] as string) ?? "");
              setPage(1);
            }}
          >
            {(t) => <SelectItem key={String(t.id)}>{t.nama_toko}</SelectItem>}
          </Select>
        )}
        <Select
          aria-label="Filter status"
          className="sm:max-w-xs"
          placeholder="Semua status"
          selectedKeys={status ? [status] : []}
          onSelectionChange={(keys) => {
            setStatus((Array.from(keys)[0] as StatusPesanan) ?? "");
            setPage(1);
          }}
        >
          {(Object.keys(STATUS_PESANAN) as StatusPesanan[]).map((key) => (
            <SelectItem key={key}>{STATUS_PESANAN[key].label}</SelectItem>
          ))}
        </Select>
        <Input
          type="date"
          label="Dari tanggal"
          labelPlacement="outside-left"
          className="sm:max-w-[16rem]"
          value={dari}
          max={sampai || undefined}
          onValueChange={(v) => {
            setDari(v);
            setPage(1);
          }}
        />
        <Input
          type="date"
          label="Sampai"
          labelPlacement="outside-left"
          className="sm:max-w-[14rem]"
          value={sampai}
          min={dari || undefined}
          isInvalid={rentangTerbalik}
          errorMessage="Tidak boleh sebelum tanggal mulai"
          onValueChange={(v) => {
            setSampai(v);
            setPage(1);
          }}
        />
        {(dari || sampai) && (
          <Button
            variant="light"
            onPress={() => {
              setDari("");
              setSampai("");
              setPage(1);
            }}
          >
            Reset tanggal
          </Button>
        )}
      </div>

      <Table
        aria-label="Daftar pesanan"
        selectionMode="single"
        onRowAction={(key) => setSelected(data.find((p) => String(p.id) === String(key)) ?? null)}
        bottomContent={
          meta && meta.totalPages > 1 ? (
            <div className="flex justify-center">
              <Pagination showControls page={page} total={meta.totalPages} onChange={setPage} />
            </div>
          ) : null
        }
      >
        <TableHeader>
          {[
            <TableColumn key="kode">KODE</TableColumn>,
            ...(isAdmin ? [<TableColumn key="toko">TOKO</TableColumn>] : []),
            <TableColumn key="pembeli">PEMBELI</TableColumn>,
            <TableColumn key="hp">NO. HP</TableColumn>,
            <TableColumn key="tanggal">TANGGAL</TableColumn>,
            <TableColumn key="total">TOTAL</TableColumn>,
            <TableColumn key="status">STATUS</TableColumn>,
          ]}
        </TableHeader>
        <TableBody items={data} isLoading={isLoading} loadingContent="Memuat..." emptyContent="Belum ada pesanan.">
          {(p) => (
            <TableRow key={p.id} className="cursor-pointer">
              {[
                <TableCell key="kode" className="font-mono text-xs">{p.kode}</TableCell>,
                ...(isAdmin ? [<TableCell key="toko">{p.toko.nama_toko}</TableCell>] : []),
                <TableCell key="pembeli">
                  <User
                    name={p.user?.username}
                    description={p.user?.email}
                    avatarProps={{ src: p.user?.photo ?? undefined, size: "sm", imgProps: { referrerPolicy: "no-referrer" } }}
                  />
                </TableCell>,
                <TableCell key="hp">{p.user?.nomor_hp ?? "-"}</TableCell>,
                <TableCell key="tanggal">{formatTanggal(p.createdAt)}</TableCell>,
                <TableCell key="total">{currency_format(p.total)}</TableCell>,
                <TableCell key="status">
                  <Chip size="sm" variant="flat" color={STATUS_PESANAN[p.status].color}>
                    {STATUS_PESANAN[p.status].label}
                  </Chip>
                </TableCell>,
              ]}
            </TableRow>
          )}
        </TableBody>
      </Table>

      <Modal isOpen={!!selected} onClose={() => setSelected(null)} size="lg" scrollBehavior="inside">
        <ModalContent>
          {selected && (
            <>
              <ModalHeader className="flex flex-col gap-1">
                <span className="font-mono">{selected.kode}</span>
                <span className="text-xs font-normal text-default-500">
                  {isAdmin && `${selected.toko.nama_toko} · `}
                  {selected.user?.username} · {formatTanggal(selected.createdAt)}
                </span>
              </ModalHeader>
              <ModalBody>
                <Chip size="sm" variant="flat" color={STATUS_PESANAN[selected.status].color}>
                  {STATUS_PESANAN[selected.status].label}
                </Chip>
                <div className="text-sm bg-default-50 rounded-lg p-3 flex items-center justify-between gap-3">
                  <div>
                    <p className="font-semibold">Kontak pembeli</p>
                    <p className="text-default-600">{selected.user?.nomor_hp ?? "Belum ada nomor HP"}</p>
                  </div>
                  {selected.user?.nomor_hp && (
                    <Button
                      as="a"
                      href={waLink(selected.user.nomor_hp, `Halo ${selected.user.username}, terkait pesanan ${selected.kode} di InBiz:`)}
                      target="_blank"
                      rel="noopener noreferrer"
                      size="sm"
                      color="success"
                      variant="flat"
                      startContent={<MessageCircle className="w-4 h-4" />}
                    >
                      Chat WA
                    </Button>
                  )}
                </div>
                <div className="flex flex-col gap-2 text-sm">
                  {selected.items.map((item) => (
                    <div key={item.id} className="flex justify-between gap-4">
                      <span>
                        {item.nama_produk} <span className="text-default-500">x{item.quantiti}</span>
                      </span>
                      <span className="font-semibold">{currency_format(item.subtotal)}</span>
                    </div>
                  ))}
                  <div className="flex justify-between border-t border-default-100 pt-2 font-bold">
                    <span>Total</span>
                    <span>{currency_format(selected.total)}</span>
                  </div>
                </div>
                {selected.catatan && (
                  <div className="text-sm bg-default-50 rounded-lg p-3">
                    <p className="font-semibold">Catatan pembeli</p>
                    <p className="whitespace-pre-line text-default-600">{selected.catatan}</p>
                  </div>
                )}
              </ModalBody>
              <ModalFooter>
                {isAdmin && <p className="text-xs text-default-400 mr-auto">Status pesanan hanya dapat diubah oleh pemilik usaha.</p>}
                {!isAdmin && AKSI[selected.status].map((a) => (
                  <Button
                    key={a.to}
                    color={a.color}
                    variant={a.color === "danger" ? "flat" : "solid"}
                    isLoading={updating === a.to}
                    isDisabled={!!updating && updating !== a.to}
                    onPress={() => handleUpdate(a.to)}
                  >
                    {a.label}
                  </Button>
                ))}
              </ModalFooter>
            </>
          )}
        </ModalContent>
      </Modal>
    </div>
  );
};

export default ManagePesanan;
