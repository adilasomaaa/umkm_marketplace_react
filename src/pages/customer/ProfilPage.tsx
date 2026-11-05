import { useState } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { Avatar, Button, Card, CardBody, Input } from '@heroui/react';
import { Phone } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { authService } from '@/services/AuthService';

const NOMOR_HP_REGEX = /^(\+62|62|0)8\d{7,12}$/;

const ProfilPage = () => {
  const { user, refreshUser } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [params] = useSearchParams();
  const redirect = params.get('redirect');
  const [nomorHp, setNomorHp] = useState(user?.nomor_hp ?? '');
  const [isSaving, setIsSaving] = useState(false);

  const cleaned = nomorHp.replace(/[\s-]/g, '');
  const isInvalid = cleaned.length > 0 && !NOMOR_HP_REGEX.test(cleaned);
  const isUnchanged = cleaned === (user?.nomor_hp ?? '');

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await authService.updateProfil({ nomor_hp: cleaned });
      await refreshUser();
      // Kembali ke halaman asal (mis. checkout) beserta state-nya.
      if (redirect?.startsWith('/') && !redirect.startsWith('//')) {
        navigate(redirect, { replace: true, state: location.state });
      }
    } catch {
      // toast sudah ditampilkan oleh fetcher
    } finally {
      setIsSaving(false);
    }
  };

  if (!user) return null;

  return (
    <div className="mx-auto px-4 sm:px-6 lg:px-8 max-w-xl py-8 flex flex-col gap-6 text-left">
      <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight">Profil Saya</h1>

      <Card className="border border-default-100 shadow-sm" radius="lg">
        <CardBody className="p-6 flex flex-col gap-6">
          <div className="flex items-center gap-4">
            <Avatar
              src={user.photo ?? undefined}
              name={user.username}
              imgProps={{ referrerPolicy: 'no-referrer' }}
              className="w-16 h-16"
            />
            <div className="min-w-0">
              <p className="font-bold text-gray-800 truncate">{user.username}</p>
              <p className="text-sm text-default-500 truncate">{user.email}</p>
              <p className="text-xs text-default-400 mt-1">Nama dan foto mengikuti akun Google Anda.</p>
            </div>
          </div>

          <form
            className="flex flex-col gap-4"
            onSubmit={(e) => {
              e.preventDefault();
              handleSave();
            }}
          >
            <Input
              label="Nomor HP / WhatsApp"
              placeholder="081234567890"
              type="tel"
              inputMode="tel"
              value={nomorHp}
              onValueChange={setNomorHp}
              startContent={<Phone className="w-4 h-4 text-default-400" />}
              isInvalid={isInvalid}
              errorMessage="Nomor HP tidak valid (contoh: 081234567890)"
              description="Nomor ini ditampilkan ke toko untuk mengonfirmasi pesanan Anda."
            />
            <Button
              type="submit"
              color="success"
              className="self-end text-white font-semibold"
              isLoading={isSaving}
              isDisabled={!cleaned || isInvalid || isUnchanged}
            >
              Simpan
            </Button>
          </form>
        </CardBody>
      </Card>
    </div>
  );
};

export default ProfilPage;
