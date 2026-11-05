import { useRef, useState, type ReactNode } from "react";
import { Card, CardBody, CardHeader, Divider } from "@heroui/react";

type Slide = { key: string; label: string; content: ReactNode };

/**
 * Kartu dengan beberapa tampilan yang bisa di-swipe horizontal (scroll-snap native, tanpa library).
 * Slide pertama tampil default; geser ke kiri atau klik tab untuk pindah.
 */
const SwipePanel = ({ title, subtitle, slides }: { title: ReactNode; subtitle?: ReactNode; slides: Slide[] }) => {
  const trackRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);

  const goTo = (index: number) => {
    const track = trackRef.current;
    if (!track) return;
    track.scrollTo({ left: index * track.clientWidth, behavior: "smooth" });
  };

  const handleScroll = () => {
    const track = trackRef.current;
    if (!track) return;
    setActive(Math.round(track.scrollLeft / track.clientWidth));
  };

  return (
    <Card className="shadow-sm border border-default-100 text-left">
      <CardHeader className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="text-lg font-extrabold text-gray-900">{title}</div>
          {subtitle && <div className="text-xs text-default-500 mt-0.5">{subtitle}</div>}
        </div>
        <div role="tablist" aria-label="Pilih tampilan" className="flex rounded-full bg-default-100 p-1 shrink-0">
          {slides.map((s, i) => (
            <button
              key={s.key}
              role="tab"
              type="button"
              aria-selected={active === i}
              onClick={() => goTo(i)}
              className={`px-3 py-1 text-xs font-semibold rounded-full transition-colors ${
                active === i ? "bg-white text-gray-900 shadow-sm" : "text-default-500 hover:text-gray-800"
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>
      </CardHeader>
      <Divider />
      <CardBody className="p-0">
        <div
          ref={trackRef}
          onScroll={handleScroll}
          className="flex overflow-x-auto snap-x snap-mandatory scroll-smooth [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {slides.map((s) => (
            <section key={s.key} aria-label={s.label} className="w-full shrink-0 snap-start p-4">
              {s.content}
            </section>
          ))}
        </div>
        <div className="flex justify-center gap-1.5 pb-3" aria-hidden>
          {slides.map((s, i) => (
            <span key={s.key} className={`h-1.5 rounded-full transition-all ${active === i ? "w-5 bg-success-500" : "w-1.5 bg-default-300"}`} />
          ))}
        </div>
      </CardBody>
    </Card>
  );
};

export default SwipePanel;
