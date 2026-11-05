import {
  Avatar,
  Button,
  Chip,
  Drawer,
  DrawerBody,
  DrawerContent,
  DrawerFooter,
  Snippet,
} from "@heroui/react";
import {
  BadgeCheck,
  CalendarDays,
  Check,
  FileBadge2,
  KeyRound,
  Mail,
  MessageSquareWarning,
  Store,
  User,
  X,
} from "lucide-react";
import type { ReactNode } from "react";
import type { Pendaftar } from "@/models";
import { STATUS_META, formatTanggal, inisial, passwordAwal } from "./pendaftarMeta";

type Props = {
  item: Pendaftar | null;
  isOpen: boolean;
  onClose: () => void;
  onApprove: () => void;
  onReject: () => void;
};

const Section = ({ title, children }: { title: string; children: ReactNode }) => (
  <section className="rounded-2xl border border-default-200 bg-content1 p-5">
    <h3 className="mb-4 text-[11px] font-semibold uppercase tracking-[0.14em] text-default-400">
      {title}
    </h3>
    <div className="flex flex-col gap-4">{children}</div>
  </section>
);

const Row = ({ icon, label, children }: { icon: ReactNode; label: string; children: ReactNode }) => (
  <div className="flex items-start gap-3">
    <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-default-100 text-default-500">
      {icon}
    </div>
    <div className="min-w-0 flex-1">
      <p className="text-xs text-default-400">{label}</p>
      <div className="break-words text-sm font-medium text-foreground">{children}</div>
    </div>
  </div>
);

const PendaftarReviewDrawer = ({ item, isOpen, onClose, onApprove, onReject }: Props) => {
  const meta = item ? STATUS_META[item.status] : null;
  const StatusIcon = meta?.icon;

  return (
    <Drawer isOpen={isOpen} onClose={onClose} size="lg" backdrop="opaque">
      <DrawerContent>
        {() =>
          item && meta && StatusIcon ? (
            <>
              <div className="relative overflow-hidden bg-gradient-to-br from-primary-600 via-primary-500 to-secondary-500 px-6 pb-7 pt-10 text-white">
                <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-white/10" />
                <div className="pointer-events-none absolute -bottom-20 right-20 h-40 w-40 rounded-full bg-white/5" />
                <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-white/70">
                  Verifikasi Pendaftaran
                </p>
                <div className="mt-4 flex items-center gap-4">
                  <Avatar
                    name={inisial(item.nama_toko)}
                    className="h-16 w-16 shrink-0 bg-white/20 text-xl font-semibold text-white ring-2 ring-white/40"
                  />
                  <div className="min-w-0">
                    <h2 className="truncate text-2xl font-semibold">{item.nama_toko}</h2>
                    <p className="text-sm text-white/80">Diajukan {formatTanggal(item.createdAt)}</p>
                  </div>
                </div>
                <Chip
                  className="mt-5 border-white/30 bg-white/15 text-white"
                  variant="bordered"
                  startContent={<StatusIcon className="ml-1 h-3.5 w-3.5" />}
                >
                  {meta.label}
                </Chip>
              </div>

              <DrawerBody className="flex flex-col gap-4 bg-default-50 py-6">
                <Section title="Data usaha">
                  <Row icon={<Store className="h-4 w-4" />} label="Nama toko">
                    {item.nama_toko}
                  </Row>
                  <Row icon={<FileBadge2 className="h-4 w-4" />} label="Nomor Induk Berusaha (NIB)">
                    <Snippet size="sm" symbol="" variant="flat" className="mt-1 font-mono">
                      {item.nib}
                    </Snippet>
                  </Row>
                </Section>

                <Section title="Pemilik">
                  <Row icon={<User className="h-4 w-4" />} label="Nama pemilik">
                    {item.nama_pemilik}
                  </Row>
                  <Row icon={<Mail className="h-4 w-4" />} label="Email">
                    <a href={`mailto:${item.email}`} className="text-primary hover:underline">
                      {item.email}
                    </a>
                  </Row>
                </Section>

                {item.status === "menunggu" && (
                  <Section title="Jika disetujui">
                    <ul className="flex flex-col gap-3 text-sm text-default-600">
                      {[
                        <>Akun pemilik dibuat dengan login <b className="text-foreground">{item.email}</b></>,
                        <>Toko dan cabang utama langsung <b className="text-foreground">aktif</b></>,
                        <>Email berisi data login dikirim ke pemilik</>,
                      ].map((text, i) => (
                        <li key={i} className="flex gap-2.5">
                          <BadgeCheck className="mt-0.5 h-4 w-4 shrink-0 text-success" />
                          <span>{text}</span>
                        </li>
                      ))}
                    </ul>
                    <div className="flex items-center gap-3 rounded-xl border border-dashed border-default-300 bg-default-100/60 px-4 py-3">
                      <KeyRound className="h-4 w-4 shrink-0 text-default-500" />
                      <div className="min-w-0">
                        <p className="text-xs text-default-400">Password awal (NIB + tanggal daftar)</p>
                        <p className="truncate font-mono text-sm font-semibold tracking-wide">
                          {passwordAwal(item)}
                        </p>
                      </div>
                    </div>
                  </Section>
                )}

                {item.status === "ditolak" && (
                  <section className="rounded-2xl border border-danger-200 bg-danger-50 p-5">
                    <div className="mb-2 flex items-center gap-2 text-danger">
                      <MessageSquareWarning className="h-4 w-4" />
                      <h3 className="text-[11px] font-semibold uppercase tracking-[0.14em]">
                        Catatan penolakan
                      </h3>
                    </div>
                    <p className="whitespace-pre-line text-sm text-danger-700">
                      {item.catatan || "Tidak ada catatan."}
                    </p>
                  </section>
                )}

                <Section title="Riwayat">
                  <ol className="relative ml-1 border-l border-default-200 pl-6">
                    <li className="relative pb-5">
                      <span className="absolute -left-[31px] top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-primary ring-4 ring-content1" />
                      <p className="text-sm font-medium">Pendaftaran diajukan</p>
                      <p className="flex items-center gap-1 text-xs text-default-400">
                        <CalendarDays className="h-3 w-3" /> {formatTanggal(item.createdAt, true)}
                      </p>
                    </li>
                    <li className="relative">
                      <span
                        className={`absolute -left-[31px] top-0.5 h-4 w-4 rounded-full ring-4 ring-content1 ${meta.dot}`}
                      />
                      <p className="text-sm font-medium">
                        {item.status === "menunggu" ? "Menunggu keputusan admin" : `Pendaftaran ${meta.label.toLowerCase()}`}
                      </p>
                      {item.status !== "menunggu" && (
                        <p className="flex items-center gap-1 text-xs text-default-400">
                          <CalendarDays className="h-3 w-3" /> {formatTanggal(item.updatedAt, true)}
                        </p>
                      )}
                    </li>
                  </ol>
                </Section>
              </DrawerBody>

              {item.status === "menunggu" && (
                <DrawerFooter className="border-t border-default-200 bg-content1">
                  <Button
                    color="danger"
                    variant="flat"
                    className="flex-1 font-medium"
                    startContent={<X className="h-4 w-4" />}
                    onPress={onReject}
                  >
                    Tolak
                  </Button>
                  <Button
                    color="success"
                    variant="shadow"
                    className="flex-1 font-semibold text-white"
                    startContent={<Check className="h-4 w-4" />}
                    onPress={onApprove}
                  >
                    Setujui pendaftaran
                  </Button>
                </DrawerFooter>
              )}
            </>
          ) : null
        }
      </DrawerContent>
    </Drawer>
  );
};

export default PendaftarReviewDrawer;
