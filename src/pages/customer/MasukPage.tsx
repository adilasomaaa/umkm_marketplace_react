import { useState } from 'react';
import { Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { GoogleLogin } from '@react-oauth/google';
import { Card, CardBody, addToast } from '@heroui/react';
import { ShoppingBag } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { authService } from '@/services/AuthService';
import { getRole } from '@/lib/rbac';

// Hanya izinkan redirect ke path internal (cegah open redirect).
const safeRedirect = (value: string | null) =>
  value && value.startsWith('/') && !value.startsWith('//') ? value : '/';

const MasukPage = () => {
  const { user, isLoading, login } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const redirect = safeRedirect(params.get('redirect'));
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isLoading && user && getRole(user) === 'customer') {
    return <Navigate to={redirect} replace />;
  }

  const handleCredential = async (credential?: string) => {
    if (!credential) return;
    setIsSubmitting(true);
    try {
      const res = await authService.loginGoogle(credential);
      login(res.token);
      navigate(redirect, { replace: true });
    } catch (error) {
      addToast({ title: 'Gagal masuk', description: error instanceof Error ? error.message : undefined, color: 'danger' });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="mx-auto px-4 max-w-7xl py-16">
      <Card className="max-w-sm mx-auto border border-default-100 shadow-sm" radius="lg">
        <CardBody className="p-8 flex flex-col items-center gap-4 text-center">
          <div className="w-14 h-14 bg-success-50 rounded-full flex items-center justify-center">
            <ShoppingBag className="w-7 h-7 text-success-600" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-800">Masuk untuk Belanja</h1>
            <p className="text-sm text-default-500 mt-1">
              Masuk dengan akun Google untuk menyimpan keranjang, memesan, dan melihat riwayat pesanan Anda.
            </p>
          </div>

          {user && getRole(user) !== 'customer' && (
            <p className="text-xs text-danger-500">
              Anda sedang masuk sebagai pengelola toko. Keluar terlebih dahulu untuk berbelanja.
            </p>
          )}

          <div className={isSubmitting ? 'pointer-events-none opacity-60' : ''}>
            <GoogleLogin
              onSuccess={(res) => handleCredential(res.credential)}
              onError={() => addToast({ title: 'Gagal masuk dengan Google', color: 'danger' })}
              text="signin_with"
              shape="pill"
            />
          </div>
        </CardBody>
      </Card>
    </div>
  );
};

export default MasukPage;
