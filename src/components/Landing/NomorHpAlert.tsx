import { Alert, Button } from '@heroui/react';
import { Link, useLocation } from 'react-router-dom';

/** Peringatan untuk customer yang belum mengisi nomor HP (wajib sebelum memesan). */
const NomorHpAlert = () => {
  const location = useLocation();
  return (
    <Alert
      color="warning"
      title="Nomor HP belum diisi"
      description="Toko membutuhkan nomor HP Anda untuk mengonfirmasi pesanan. Lengkapi profil terlebih dahulu."
      endContent={
        <Button
          as={Link}
          to={`/profil?redirect=${encodeURIComponent(location.pathname)}`}
          state={location.state}
          size="sm"
          color="warning"
          variant="flat"
        >
          Isi Nomor HP
        </Button>
      }
    />
  );
};

export default NomorHpAlert;
