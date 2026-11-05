import { Avatar, Button, Chip, Input, Progress } from "@heroui/react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff, KeyRound, Mail, Save, ShieldAlert, ShieldCheck, Store, UserRound } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { useForm } from "react-hook-form";
import DashboardBreadcrumbs from "@/components/Dashboard/Breadcrumbs";
import { useAuth } from "@/context/AuthContext";
import { authService } from "@/services/AuthService";
import { akunSchema, passwordSchema, type AkunSchema, type PasswordSchema } from "@/schemas/ProfilSchema";

const ROLE_LABEL: Record<string, string> = { admin: "Administrator", client: "Pemilik Usaha" };

const inisial = (nama: string) =>
  nama.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]!.toUpperCase()).join("");

/** Skor kasar 0–4 untuk indikator kekuatan password. */
const kekuatan = (pw: string) => {
  if (!pw) return { score: 0, label: "", color: "default" as const };
  let score = 0;
  if (pw.length >= 8) score++;
  if (pw.length >= 12) score++;
  if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) score++;
  if (/\d/.test(pw) && /[^A-Za-z0-9]/.test(pw)) score++;
  const map = [
    { label: "Sangat lemah", color: "danger" as const },
    { label: "Lemah", color: "danger" as const },
    { label: "Cukup", color: "warning" as const },
    { label: "Kuat", color: "success" as const },
    { label: "Sangat kuat", color: "success" as const },
  ];
  return { score, ...map[score] };
};

const Card = ({
  icon,
  title,
  description,
  highlight,
  children,
}: {
  icon: ReactNode;
  title: string;
  description: string;
  highlight?: boolean;
  children: ReactNode;
}) => (
  <section
    className={`rounded-2xl border bg-content1 p-6 ${
      highlight ? "border-warning-300 shadow-lg shadow-warning/10 ring-2 ring-warning/20" : "border-default-200"
    }`}
  >
    <div className="mb-6 flex items-start gap-3">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-default-100 text-default-600">{icon}</div>
      <div>
        <h2 className="text-lg font-semibold">{title}</h2>
        <p className="text-sm text-default-500">{description}</p>
      </div>
    </div>
    {children}
  </section>
);

const PasswordInput = ({
  label,
  error,
  autoComplete,
  ...rest
}: { label: string; error?: string; autoComplete: string } & React.ComponentProps<typeof Input>) => {
  const [visible, setVisible] = useState(false);
  return (
    <Input
      {...rest}
      label={label}
      labelPlacement="outside"
      placeholder=" "
      variant="bordered"
      autoComplete={autoComplete}
      type={visible ? "text" : "password"}
      isInvalid={!!error}
      errorMessage={error}
      endContent={
        <button
          type="button"
          className="text-default-400 hover:text-default-600"
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? "Sembunyikan password" : "Tampilkan password"}
        >
          {visible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
        </button>
      }
    />
  );
};

const ProfilePage = () => {
  const { user, refreshUser } = useAuth();
  const nama = user?.pemilikToko?.nama ?? user?.username ?? "";

  const akunForm = useForm<AkunSchema>({ resolver: zodResolver(akunSchema), defaultValues: { nama } });
  const pwForm = useForm<PasswordSchema>({
    resolver: zodResolver(passwordSchema),
    defaultValues: { currentPassword: "", newPassword: "", confirmPassword: "" },
  });

  useEffect(() => {
    akunForm.reset({ nama });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nama]);

  const simpanAkun = akunForm.handleSubmit(async (values) => {
    try {
      await authService.updateAkun(values);
      await refreshUser();
    } catch (error) {
      console.error("Gagal memperbarui nama:", error);
    }
  });

  const simpanPassword = pwForm.handleSubmit(async ({ currentPassword, newPassword }) => {
    try {
      await authService.changePassword({ currentPassword, newPassword });
      pwForm.reset();
      await refreshUser();
    } catch (error) {
      console.error("Gagal mengganti password:", error);
    }
  });

  const newPassword = pwForm.watch("newPassword");
  const strength = kekuatan(newPassword);
  const mustChange = !!user?.mustChangePassword;
  const roleName = user?.roles?.name ?? "";

  return (
    <div>
      <DashboardBreadcrumbs />

      <div className="relative my-4 overflow-hidden rounded-3xl bg-gradient-to-br from-primary-600 via-primary-500 to-secondary-500 p-6 text-white sm:p-8">
        <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-white/10" />
        <div className="pointer-events-none absolute -bottom-24 right-32 h-48 w-48 rounded-full bg-white/5" />
        <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center">
          <Avatar
            name={inisial(nama || user?.email || "?")}
            src={user?.photo ?? undefined}
            className="h-20 w-20 shrink-0 bg-white/20 text-2xl font-semibold text-white ring-4 ring-white/30"
          />
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-white/70">Profil Saya</p>
            <h1 className="mt-1 truncate text-2xl font-semibold sm:text-3xl">{nama || "Tanpa nama"}</h1>
            <div className="mt-3 flex flex-wrap items-center gap-2 text-sm text-white/85">
              <span className="flex items-center gap-1.5"><Mail className="h-4 w-4" />{user?.email}</span>
              {user?.toko?.nama_toko && (
                <span className="flex items-center gap-1.5"><Store className="h-4 w-4" />{user.toko.nama_toko}</span>
              )}
            </div>
          </div>
          <div className="flex flex-wrap gap-2 sm:ml-auto sm:flex-col sm:items-end">
            {roleName && (
              <Chip variant="bordered" className="border-white/30 bg-white/15 text-white">
                {ROLE_LABEL[roleName] ?? roleName}
              </Chip>
            )}
            <Chip
              variant="bordered"
              className="border-white/30 bg-white/15 text-white"
              startContent={
                mustChange ? <ShieldAlert className="ml-1 h-3.5 w-3.5" /> : <ShieldCheck className="ml-1 h-3.5 w-3.5" />
              }
            >
              {mustChange ? "Password awal" : "Password aman"}
            </Chip>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card icon={<UserRound className="h-5 w-5" />} title="Informasi akun" description="Nama ini tampil di dashboard dan data personil toko.">
          <form onSubmit={simpanAkun} className="flex flex-col gap-6">
            <Input
              {...akunForm.register("nama")}
              label="Nama"
              labelPlacement="outside"
              placeholder="Nama lengkap"
              variant="bordered"
              autoComplete="name"
              isInvalid={!!akunForm.formState.errors.nama}
              errorMessage={akunForm.formState.errors.nama?.message}
            />
            <Input
              value={user?.email ?? ""}
              label="Email"
              labelPlacement="outside"
              variant="flat"
              isReadOnly
              description="Email dipakai untuk masuk dan tidak dapat diubah di sini."
            />
            <div className="flex justify-end">
              <Button
                type="submit"
                color="primary"
                className="font-semibold"
                startContent={!akunForm.formState.isSubmitting && <Save className="h-4 w-4" />}
                isLoading={akunForm.formState.isSubmitting}
                isDisabled={!akunForm.formState.isDirty}
              >
                Simpan nama
              </Button>
            </div>
          </form>
        </Card>

        <Card
          icon={<KeyRound className="h-5 w-5" />}
          title="Ganti password"
          description={
            mustChange
              ? "Anda masih memakai password awal dari sistem. Segera ganti dengan password milik Anda sendiri."
              : "Gunakan minimal 8 karakter, gabungkan huruf besar, angka, dan simbol."
          }
          highlight={mustChange}
        >
          <form onSubmit={simpanPassword} className="flex flex-col gap-6">
            <PasswordInput
              {...pwForm.register("currentPassword")}
              label="Password saat ini"
              autoComplete="current-password"
              error={pwForm.formState.errors.currentPassword?.message}
            />
            <div className="flex flex-col gap-2">
              <PasswordInput
                {...pwForm.register("newPassword")}
                label="Password baru"
                autoComplete="new-password"
                error={pwForm.formState.errors.newPassword?.message}
              />
              {newPassword && (
                <div className="flex items-center gap-3">
                  <Progress
                    aria-label="Kekuatan password"
                    size="sm"
                    value={(strength.score / 4) * 100}
                    color={strength.color}
                    className="flex-1"
                  />
                  <span className="w-24 text-right text-xs text-default-500">{strength.label}</span>
                </div>
              )}
            </div>
            <PasswordInput
              {...pwForm.register("confirmPassword")}
              label="Ulangi password baru"
              autoComplete="new-password"
              error={pwForm.formState.errors.confirmPassword?.message}
            />
            <div className="flex justify-end">
              <Button
                type="submit"
                color={mustChange ? "warning" : "primary"}
                variant={mustChange ? "shadow" : "solid"}
                className="font-semibold"
                startContent={!pwForm.formState.isSubmitting && <ShieldCheck className="h-4 w-4" />}
                isLoading={pwForm.formState.isSubmitting}
              >
                Perbarui password
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </div>
  );
};

export default ProfilePage;
