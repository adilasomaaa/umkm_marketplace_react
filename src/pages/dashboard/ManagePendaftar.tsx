import { useCallback, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import DashboardBreadcrumbs from "@/components/Dashboard/Breadcrumbs";
import { type SortDescriptor, type Selection, Avatar, Button, Chip, Tooltip } from "@heroui/react";
import { ArrowRight, Eye, Trash2 } from "lucide-react";
import DataTable, { type Column, type FilterConfig } from "@/components/Dashboard/DataTable";
import type { Pendaftar } from "@/models";
import { pendaftarService } from "@/services/PendaftarService";
import DeleteModal from "@/components/Dashboard/DeleteModal";
import PendaftarReviewDrawer from "@/components/Dashboard/Pendaftar/PendaftarReviewDrawer";
import PendaftarDecisionModal from "@/components/Dashboard/Pendaftar/PendaftarDecisionModal";
import { STATUS_META, formatTanggal, inisial } from "@/components/Dashboard/Pendaftar/pendaftarMeta";

type StatusKey = Pendaftar["status"];
const STATUS_KEYS: StatusKey[] = ["menunggu", "diterima", "ditolak"];

const ManagePendaftar = () => {
  const [items, setItems] = useState<Pendaftar[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [paginationInfo, setPaginationInfo] = useState({ page: 1, limit: 10, totalData: 0, totalPages: 1 });
  const [counts, setCounts] = useState<Record<StatusKey, number | null>>({
    menunggu: null,
    diterima: null,
    ditolak: null,
  });

  const [reviewItem, setReviewItem] = useState<Pendaftar | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [decision, setDecision] = useState<"terima" | "tolak" | null>(null);
  const [deletingItem, setDeletingItem] = useState<Pendaftar | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [params] = useSearchParams();
  const [filterValue, setFilterValue] = useState(params.get("search") ?? "");
  const [sortDescriptor, setSortDescriptor] = useState<SortDescriptor>({ column: "createdAt", direction: "descending" });
  const [filterState, setFilterState] = useState<Record<string, Selection | string>>({});

  const openReview = useCallback((item: Pendaftar) => {
    setReviewItem(item);
    setIsDrawerOpen(true);
  }, []);

  // useMemo: tanpa ini tabel dibangun ulang setiap kali drawer/modal dibuka atau ditutup.
  const columns = useMemo<Column<Pendaftar>[]>(() => [
    {
      name: "Toko",
      uid: "nama_toko",
      sortable: true,
      defaultVisible: true,
      renderCell: (item) => (
        <div className="flex items-center gap-3">
          <Avatar name={inisial(item.nama_toko)} size="sm" className="shrink-0 bg-primary-100 font-semibold text-primary" />
          <div className="min-w-0">
            <p className="truncate font-medium">{item.nama_toko}</p>
            <p className="font-mono text-xs text-default-400">NIB {item.nib}</p>
          </div>
        </div>
      ),
    },
    {
      name: "Pemilik",
      uid: "nama_pemilik",
      sortable: true,
      defaultVisible: true,
      renderCell: (item) => (
        <div className="min-w-0">
          <p className="truncate">{item.nama_pemilik}</p>
          <p className="truncate text-xs text-default-400">{item.email}</p>
        </div>
      ),
    },
    {
      name: "Status",
      uid: "status",
      sortable: true,
      defaultVisible: true,
      renderCell: (item) => {
        const meta = STATUS_META[item.status];
        const Icon = meta.icon;
        return (
          <Chip color={meta.color} variant="flat" size="sm" startContent={<Icon className="ml-1 h-3.5 w-3.5" />}>
            {meta.label}
          </Chip>
        );
      },
    },
    {
      name: "Tanggal Daftar",
      uid: "createdAt",
      sortable: true,
      defaultVisible: true,
      renderCell: (item) => <span className="text-default-500">{formatTanggal(item.createdAt)}</span>,
    },
    {
      name: "AKSI",
      uid: "actions",
      defaultVisible: true,
      renderCell: (item) => (
        <div className="flex items-center justify-end gap-1">
          {item.status === "menunggu" ? (
            <Button
              size="sm"
              color="primary"
              variant="shadow"
              className="font-medium"
              endContent={<ArrowRight className="h-3.5 w-3.5" />}
              onPress={() => openReview(item)}
            >
              Tinjau
            </Button>
          ) : (
            <Button size="sm" variant="flat" startContent={<Eye className="h-3.5 w-3.5" />} onPress={() => openReview(item)}>
              Detail
            </Button>
          )}
          <Tooltip content="Hapus" color="danger">
            <Button isIconOnly size="sm" variant="light" onPress={() => setDeletingItem(item)} aria-label="Hapus">
              <Trash2 className="h-4 w-4 text-default-400" />
            </Button>
          </Tooltip>
        </div>
      ),
    },
  ], [openReview]);

  const filterConfig = useMemo<FilterConfig[]>(() => [
    {
      key: "status",
      label: "Status",
      type: "dropdown",
      selectionMode: "multiple",
      options: STATUS_KEYS.map((k) => ({ name: STATUS_META[k].label, uid: k })),
    },
  ], []);

  const fetchCounts = useCallback(async () => {
    try {
      const results = await Promise.all(
        STATUS_KEYS.map((status) => pendaftarService.index({ page: 1, limit: 1, status })),
      );
      setCounts({
        menunggu: results[0].meta.totalData,
        diterima: results[1].meta.totalData,
        ditolak: results[2].meta.totalData,
      });
    } catch (error) {
      console.error("Gagal mengambil ringkasan:", error);
    }
  }, []);

  const fetchItems = useCallback(async () => {
    setIsLoading(true);
    try {
      const statusValue =
        filterState.status instanceof Set && filterState.status.size > 0
          ? Array.from(filterState.status).join(",")
          : undefined;
      const response = await pendaftarService.index({
        page: paginationInfo.page,
        limit: paginationInfo.limit,
        search: filterValue || undefined,
        status: statusValue,
      });
      setItems(response.data);
      setPaginationInfo(response.meta || { page: 1, limit: 10, totalData: 0, totalPages: 1 });
    } catch (error) {
      console.error("Gagal mengambil data:", error);
    } finally {
      setIsLoading(false);
    }
  }, [paginationInfo.page, paginationInfo.limit, filterValue, filterState]);

  useEffect(() => {
    const timer = setTimeout(fetchItems, 500);
    return () => clearTimeout(timer);
  }, [fetchItems]);

  useEffect(() => {
    fetchCounts();
  }, [fetchCounts]);

  const refresh = () => Promise.all([fetchItems(), fetchCounts()]);

  const selectStatus = (status: StatusKey) => {
    const current = filterState.status;
    const isOnly = current instanceof Set && current.size === 1 && current.has(status);
    setFilterState((prev) => ({ ...prev, status: isOnly ? new Set() : new Set([status]) }));
    setPaginationInfo((prev) => ({ ...prev, page: 1 }));
  };

  const submitDecision = async (payload: { status: "diterima" } | { status: "ditolak"; catatan: string }) => {
    if (!reviewItem) return;
    setIsSubmitting(true);
    try {
      await pendaftarService.update(reviewItem.id, payload);
      setDecision(null);
      setIsDrawerOpen(false);
      await refresh();
    } catch (error) {
      console.error("Gagal memproses pendaftar:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingItem) return;
    setIsSubmitting(true);
    try {
      await pendaftarService.delete(deletingItem.id);
      setDeletingItem(null);
      await refresh();
    } catch (error) {
      console.error("Gagal menghapus:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const activeStatus =
    filterState.status instanceof Set && filterState.status.size === 1
      ? (Array.from(filterState.status)[0] as StatusKey)
      : null;

  return (
    <div>
      <DashboardBreadcrumbs />
      <div className="my-4">
        <h1 className="text-2xl font-semibold">Verifikasi Pendaftar</h1>
        <p className="text-sm text-default-500">
          Tinjau pendaftaran toko baru, lalu setujui atau tolak dengan catatan.
        </p>
      </div>

      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        {STATUS_KEYS.map((status) => {
          const meta = STATUS_META[status];
          const Icon = meta.icon;
          const isActive = activeStatus === status;
          return (
            <button
              key={status}
              type="button"
              onClick={() => selectStatus(status)}
              className={`group relative overflow-hidden rounded-2xl border bg-content1 p-5 text-left transition-all hover:-translate-y-0.5 hover:shadow-lg ${
                isActive ? "border-primary shadow-md ring-2 ring-primary/20" : "border-default-200"
              }`}
            >
              <div className={`absolute inset-x-0 top-0 h-1 ${meta.dot}`} />
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm text-default-500">{meta.label}</p>
                  <p className="mt-2 text-3xl font-semibold tabular-nums">{counts[status] ?? "–"}</p>
                </div>
                <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${meta.soft}`}>
                  <Icon className="h-5 w-5" />
                </div>
              </div>
              <p className="mt-3 text-xs text-default-400 group-hover:text-default-500">
                {isActive ? "Klik lagi untuk menampilkan semua" : "Klik untuk memfilter"}
              </p>
            </button>
          );
        })}
      </div>

      <DataTable
        data={items}
        isLoading={isLoading}
        columns={columns}
        paginationInfo={paginationInfo}
        setPaginationInfo={setPaginationInfo}
        filterValue={filterValue}
        setFilterValue={setFilterValue}
        filters={filterConfig}
        filterState={filterState}
        setFilterState={setFilterState}
        sortDescriptor={sortDescriptor}
        setSortDescriptor={setSortDescriptor}
      />

      <PendaftarReviewDrawer
        item={reviewItem}
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        onApprove={() => setDecision("terima")}
        onReject={() => setDecision("tolak")}
      />

      <PendaftarDecisionModal
        mode={decision}
        item={reviewItem}
        isLoading={isSubmitting}
        onClose={() => setDecision(null)}
        onApprove={() => submitDecision({ status: "diterima" })}
        onReject={(catatan) => submitDecision({ status: "ditolak", catatan })}
      />

      <DeleteModal
        isOpen={!!deletingItem}
        onClose={() => setDeletingItem(null)}
        onConfirm={handleConfirmDelete}
        title="Hapus Pendaftar"
        message={`Apakah Anda yakin ingin menghapus "${deletingItem?.nama_toko}"? Aksi ini tidak dapat dibatalkan.`}
        isLoading={isSubmitting}
      />
    </div>
  );
};

export default ManagePendaftar;
