import type { TrenHarian } from "@/models/dashboard";

const tanggalPendek = (iso: string) =>
  new Date(`${iso}T00:00:00`).toLocaleDateString("id-ID", { day: "numeric", month: "short" });

/** Grafik batang harian sederhana (tanpa library). Tinggi batang relatif terhadap nilai tertinggi. */
const BarTren = ({ data, label, barClass = "bg-success-500" }: { data: TrenHarian[]; label: string; barClass?: string }) => {
  const max = Math.max(1, ...data.map((d) => d.jumlah));
  const total = data.reduce((sum, d) => sum + d.jumlah, 0);

  if (total === 0) {
    return <p className="text-sm text-default-400 text-center py-10">Belum ada data pada periode ini.</p>;
  }

  return (
    <div>
      <div role="img" aria-label={`${label}: total ${total} dalam ${data.length} hari`} className="flex items-end gap-px h-32">
        {data.map((d) => (
          <div
            key={d.tanggal}
            title={`${tanggalPendek(d.tanggal)}: ${d.jumlah}`}
            className={`flex-1 rounded-t-sm min-h-[2px] ${d.jumlah ? barClass : "bg-default-200"}`}
            style={{ height: `${Math.max((d.jumlah / max) * 100, 2)}%` }}
          />
        ))}
      </div>
      <div className="flex justify-between text-[11px] text-default-400 mt-1">
        <span>{tanggalPendek(data[0].tanggal)}</span>
        <span>puncak {max}/hari</span>
        <span>{tanggalPendek(data[data.length - 1].tanggal)}</span>
      </div>
    </div>
  );
};

export default BarTren;
