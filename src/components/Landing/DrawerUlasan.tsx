import type { Produk, Ulasan } from '@/models'
import { ulasanService } from '@/services/UlasanService'
import { Drawer, DrawerBody, DrawerContent, DrawerFooter, DrawerHeader, Pagination } from '@heroui/react'
import { useCallback, useEffect, useState } from 'react'
import UlasanCard from './UlasanCard'

interface DrawerUlasanProps {
    isOpen: boolean
    onOpenChange: () => void,
    produk: Produk
}

const DrawerUlasan = ({ isOpen, onOpenChange, produk }: DrawerUlasanProps) => {
    const [ulasan, setUlasan] = useState<Ulasan[]>([]);
    const [_, setIsLoading] = useState(true);

    const [paginationInfo, setPaginationInfo] = useState({
            page: 1,
            limit: 10,
            totalData: 0,
            totalPages: 1,
        });

    const fetchUlasan = useCallback(async (page: number) => {
        setIsLoading(true);
        try {
            const response = await ulasanService.landing({
                page: page,
                limit: 3,
                produkId: produk.id
            });
            setUlasan(response.data);
            setPaginationInfo(response.meta);
            setIsLoading(false);
        } catch (error) {
            console.error('Error fetching ulasan:', error);
        } finally {
            setIsLoading(false);
        }
    }, [produk])

    useEffect(() => {
        fetchUlasan(1);
        setIsLoading(false);
    }, [produk, fetchUlasan]);

  return (
    <div>
        <Drawer isOpen={isOpen} onOpenChange={onOpenChange}>
        <DrawerContent>
          {(_) => (
            <>
              <DrawerHeader className="flex flex-col gap-1">
                <span className='font-normal'>Ulasan terkait</span> 
                <span className='font-semibold'>
                    {produk.nama_produk}
                </span>
                </DrawerHeader>
              <DrawerBody>
                {ulasan && ulasan.length === 0 && (
                    <p className="text-default-400 text-center">Belum ada ulasan</p>
                )}

                {ulasan && ulasan.length > 0 && (
                    <>
                        {ulasan.map((ulasan, index) => (
                            <UlasanCard key={index} ulasan={ulasan} />
                        ))}
                        <div className="flex items-center justify-center">
                            <Pagination onChange={fetchUlasan} showControls initialPage={paginationInfo.page} total={paginationInfo.totalPages} />
                        </div>
                    </>
                )}
              </DrawerBody>
              <DrawerFooter>
                <p className="text-xs text-default-500 text-center flex-1">
                    Ulasan dapat diberikan oleh pembeli setelah pesanannya selesai, melalui halaman Pesanan Saya.
                </p>
              </DrawerFooter>
            </>
          )}
        </DrawerContent>
      </Drawer>
    </div>
  )
}

export default DrawerUlasan