import {
  Button,
  Chip,
  Modal,
  ModalBody,
  ModalContent,
  ModalFooter,
  Textarea,
} from "@heroui/react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Mail, ShieldCheck, ShieldX } from "lucide-react";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import type { Pendaftar } from "@/models";
import { penolakanSchema, type PenolakanSchema } from "@/schemas/PendaftarSchema";

type Props = {
  mode: "terima" | "tolak" | null;
  item: Pendaftar | null;
  isLoading: boolean;
  onClose: () => void;
  onApprove: () => void;
  onReject: (catatan: string) => void;
};

const ALASAN_CEPAT = [
  "NIB tidak ditemukan atau tidak valid di sistem OSS.",
  "Nama toko tidak sesuai dengan data pada NIB.",
  "Data pemilik tidak lengkap atau tidak sesuai.",
  "Jenis usaha tidak termasuk kategori UMKM yang didukung.",
];

const MAX = 1000;

const PendaftarDecisionModal = ({ mode, item, isLoading, onClose, onApprove, onReject }: Props) => {
  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors },
  } = useForm<PenolakanSchema>({
    resolver: zodResolver(penolakanSchema),
    defaultValues: { catatan: "" },
  });

  useEffect(() => {
    if (mode) reset({ catatan: "" });
  }, [mode, reset]);

  const catatan = watch("catatan") ?? "";
  const isTolak = mode === "tolak";

  const tambahAlasan = (alasan: string) => {
    const sekarang = catatan.trim();
    if (sekarang.includes(alasan)) return;
    setValue("catatan", sekarang ? `${sekarang}\n${alasan}` : alasan, {
      shouldValidate: true,
    });
  };

  return (
    <Modal
      isOpen={!!mode && !!item}
      onClose={onClose}
      size="lg"
      backdrop="opaque"
      placement="center"
      isDismissable={!isLoading}
      hideCloseButton={isLoading}
    >
      <ModalContent>
        {item && (
          <form onSubmit={isTolak ? handleSubmit((v) => onReject(v.catatan)) : (e) => { e.preventDefault(); onApprove(); }}>
            <ModalBody className="gap-5 pt-8">
              <div className="flex flex-col items-center text-center">
                <div
                  className={`flex h-16 w-16 items-center justify-center rounded-full ring-8 ${
                    isTolak ? "bg-danger-100 text-danger ring-danger-50" : "bg-success-100 text-success ring-success-50"
                  }`}
                >
                  {isTolak ? <ShieldX className="h-8 w-8" /> : <ShieldCheck className="h-8 w-8" />}
                </div>
                <h2 className="mt-5 text-xl font-semibold">
                  {isTolak ? "Tolak pendaftaran toko?" : "Setujui pendaftaran toko?"}
                </h2>
                <p className="mt-1 max-w-sm text-sm text-default-500">
                  {isTolak ? (
                    <>Pendaftaran <b className="text-foreground">{item.nama_toko}</b> akan ditolak. Catatan Anda dikirim ke pemilik melalui email.</>
                  ) : (
                    <>Akun dan toko <b className="text-foreground">{item.nama_toko}</b> akan dibuat, lalu data login dikirim ke pemilik.</>
                  )}
                </p>
              </div>

              <div className="flex items-center gap-3 rounded-xl bg-default-100 px-4 py-3">
                <Mail className="h-4 w-4 shrink-0 text-default-500" />
                <div className="min-w-0 text-sm">
                  <p className="text-xs text-default-400">Email dikirim ke</p>
                  <p className="truncate font-medium">{item.nama_pemilik} · {item.email}</p>
                </div>
              </div>

              {isTolak && (
                <div className="flex flex-col gap-3">
                  <Textarea
                    {...register("catatan")}
                    value={catatan}
                    label="Catatan penolakan"
                    labelPlacement="outside"
                    placeholder="Jelaskan alasan penolakan dan apa yang perlu diperbaiki pemilik..."
                    variant="bordered"
                    minRows={4}
                    maxRows={8}
                    maxLength={MAX}
                    isRequired
                    autoFocus
                    isInvalid={!!errors.catatan}
                    errorMessage={errors.catatan?.message}
                    description={`${catatan.length}/${MAX} karakter`}
                  />
                  <div>
                    <p className="mb-2 text-xs text-default-400">Alasan cepat</p>
                    <div className="flex flex-wrap gap-2">
                      {ALASAN_CEPAT.map((alasan) => (
                        <Chip
                          key={alasan}
                          as="button"
                          type="button"
                          variant="flat"
                          size="sm"
                          className="h-auto cursor-pointer whitespace-normal py-1 text-left hover:bg-danger-100 hover:text-danger"
                          onClick={() => tambahAlasan(alasan)}
                        >
                          {alasan}
                        </Chip>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </ModalBody>

            <ModalFooter className="pb-6">
              <Button variant="light" onPress={onClose} isDisabled={isLoading}>
                Batal
              </Button>
              <Button
                type="submit"
                color={isTolak ? "danger" : "success"}
                variant="shadow"
                className="font-semibold text-white"
                isLoading={isLoading}
              >
                {isTolak ? "Tolak & kirim email" : "Setujui & kirim email"}
              </Button>
            </ModalFooter>
          </form>
        )}
      </ModalContent>
    </Modal>
  );
};

export default PendaftarDecisionModal;
