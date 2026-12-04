import { Link, createFileRoute, notFound } from "@tanstack/react-router";
import { getRoomType } from "@/lib/server-fns";
import { Image } from "@/components/ui/image";
import { useCurrency } from "@/lib/CurrencyContext";
import { BedDouble, Maximize, Users } from "lucide-react";

export const Route = createFileRoute("/_site/rooms/$roomTypeId")({
  loader: async ({ params }) => {
    const roomType = await getRoomType({ data: { id: params.roomTypeId } });
    if (!roomType) throw notFound();
    return roomType;
  },
  head: ({ loaderData }) => ({
    meta: [{ title: `${loaderData?.name ?? "Өрөө"} — Алтай Номад` }],
  }),
  component: RoomTypePage,
});

function RoomTypePage() {
  const roomType = Route.useLoaderData();
  const { convert } = useCurrency();

  return (
    <div className="container-page py-14 md:py-20">
      <div className="grid gap-10 lg:grid-cols-[1.6fr_1fr] lg:gap-16">
        <div>
          <div className="overflow-hidden rounded-2xl bg-secondary">
            <Image
              src={roomType.image_url}
              alt={roomType.name}
              className="aspect-[16/10] w-full"
              originWidth={1600}
              originHeight={1000}
            />
          </div>

          <p className="eyebrow mt-10">Өрөөний төрөл</p>
          <h1 className="mt-3 text-4xl leading-tight md:text-5xl">{roomType.name}</h1>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-muted-foreground">
            {roomType.description}
          </p>

          <div className="mt-8 flex flex-wrap gap-8 border-y border-border/70 py-6 text-sm">
            <span className="inline-flex items-center gap-2 text-foreground/80">
              <Users className="h-4 w-4 text-primary" strokeWidth={1.6} /> {roomType.capacity} хүртэл хүн
            </span>
            {roomType.bed_type && (
              <span className="inline-flex items-center gap-2 text-foreground/80">
                <BedDouble className="h-4 w-4 text-primary" strokeWidth={1.6} /> {roomType.bed_type}
              </span>
            )}
            {roomType.size_sqm ? (
              <span className="inline-flex items-center gap-2 text-foreground/80">
                <Maximize className="h-4 w-4 text-primary" strokeWidth={1.6} /> {roomType.size_sqm} м²
              </span>
            ) : null}
          </div>

          {roomType.amenities?.length ? (
            <div className="mt-8">
              <p className="eyebrow">Тав тух</p>
              <ul className="mt-4 grid gap-2 sm:grid-cols-2">
                {roomType.amenities.map((amenity) => (
                  <li key={amenity} className="text-sm text-foreground/80">
                    · {amenity}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>

        <aside className="lg:sticky lg:top-28 lg:self-start">
          <div className="rounded-2xl bg-card p-6 ring-1 ring-border/70">
            <p className="text-3xl font-medium">
              {convert(roomType.base_price)}
              <span className="text-sm font-normal text-muted-foreground"> / шөнө</span>
            </p>
            <p className="mt-2 text-sm text-muted-foreground">
              Өглөөний цай, Wi-Fi багтсан. Ирэхдээ төлнө.
            </p>
            <Link
              to="/book"
              search={{ type: roomType.id }}
              className="mt-6 flex h-12 items-center justify-center rounded-full bg-primary text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
            >
              Захиалах
            </Link>
            <p className="mt-4 text-center text-xs text-muted-foreground">
              Захиалга хийхэд нэвтрэх шаардлагатай
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}