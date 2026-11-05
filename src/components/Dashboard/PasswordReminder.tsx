import { Button } from "@heroui/react";
import { KeyRound, X } from "lucide-react";
import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";

const DISMISS_KEY = "password-reminder:dismissed";
export const PROFILE_PATH = "/dashboard/profile";

const readDismissed = () => {
  try {
    return sessionStorage.getItem(DISMISS_KEY) === "1";
  } catch {
    return false;
  }
};

/** Pengingat di dashboard selama user masih memakai password awal dari sistem. */
const PasswordReminder = () => {
  const { user } = useAuth();
  const { pathname } = useLocation();
  const [dismissed, setDismissed] = useState(readDismissed);

  if (!user?.mustChangePassword || dismissed || pathname === PROFILE_PATH) return null;

  const dismiss = () => {
    try {
      sessionStorage.setItem(DISMISS_KEY, "1");
    } catch {
      // abaikan: pengingat muncul lagi saat halaman dimuat ulang
    }
    setDismissed(true);
  };

  return (
    <div className="relative mb-4 flex flex-col gap-4 overflow-hidden rounded-2xl border border-warning-200 bg-gradient-to-r from-warning-50 to-content1 p-4 sm:flex-row sm:items-center sm:p-5">
      <div className="absolute inset-y-0 left-0 w-1 bg-warning" />
      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-warning-100 text-warning-600">
        <KeyRound className="h-5 w-5" />
      </div>
      <div className="min-w-0 flex-1 pr-8 sm:pr-0">
        <p className="font-semibold text-foreground">Anda masih memakai password awal</p>
        <p className="text-sm text-default-500">
          Password awal dibuat oleh sistem dan mudah ditebak. Ganti sekarang agar akun dan toko Anda tetap aman.
        </p>
      </div>
      <Button as={Link} to={PROFILE_PATH} color="warning" variant="shadow" className="shrink-0 font-semibold">
        Ganti password
      </Button>
      <Button
        isIconOnly
        size="sm"
        variant="light"
        className="absolute right-2 top-2 sm:static"
        aria-label="Ingatkan nanti"
        onPress={dismiss}
      >
        <X className="h-4 w-4 text-default-400" />
      </Button>
    </div>
  );
};

export default PasswordReminder;
