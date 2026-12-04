import { Link } from "@tanstack/react-router";
import { Image } from "@/components/ui/image";
import { useCurrency } from "@/lib/CurrencyContext";
import { BedDouble, Maximize, Users } from "lucide-react";

export default function RoomTypeCard({ roomType }) {
  const { convert } = useCurrency();

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl bg-card ring-1 ring-border/70 transition-shadow duration-500 hover:shadow-[0_24px_60px_-40px_rgba(33,28,22,0.45)]">
      <Link to="/rooms/$roomTypeId" params={{ roomTypeId: roomType.id }} className="block overflow-hidden">
        <div className="relative aspect-[4/3] overflow-hidden bg-secondary">
          <Image
            src={roomType.image_url}
            alt={roomType.name}
            className="h-full w-full transition-transform duration-[900ms] ease-out group-hover:scale-[1.04]"
            originWidth={1200}
            originHeight={900}
          />
        </div>
      </Link>

      <div className="flex flex-1 flex-col p-6">
        <div className="flex items-start justify-between gap-4">
          <h3 className="font-display text-xl leading-snug text-foreground">
            {roomType.name}
          </h3>
          <span className="whitespace-nowrap text-sm text-muted-foreground">
            {convert(roomType.base_price)}
            <span className="text-xs"> / шөнө</span>
          </span>
        </div>

        <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-muted-foreground">
          {roomType.description}
        </p>

        <div className="mt-5 flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <Users className="h-3.5 w-3.5" /> {roomType.capacity} хүн
          </span>
          {roomType.bed_type && (
            <span className="inline-flex items-center gap-1.5">
              <BedDouble className="h-3.5 w-3.5" /> {roomType.bed_type}
            </span>
          )}
          {roomType.size_sqm ? (
            <span className="inline-flex items-center gap-1.5">
              <Maximize className="h-3.5 w-3.5" /> {roomType.size_sqm} м²
            </span>
          ) : null}
        </div>

        <div className="mt-6 flex items-center justify-between border-t border-border/70 pt-4">
          <span className="text-xs uppercase tracking-[0.16em] text-muted-foreground">
            Өдөр сонгох
          </span>
          <Link
            to="/rooms/$roomTypeId"
            params={{ roomTypeId: roomType.id }}
            className="text-sm font-medium text-primary underline-offset-4 transition-colors hover:underline"
          >
            Дэлгэрэнгүй
          </Link>
        </div>
      </div>
    </article>
  );
}