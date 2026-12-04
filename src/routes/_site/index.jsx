import { Link, createFileRoute } from "@tanstack/react-router";
import { listReviews, listRoomTypes } from "@/lib/server-fns";
import { Image } from "@/components/ui/image";
import Hero from "@/components/home/Hero";
import Testimonials from "@/components/home/Testimonials";
import RoomTypeCard from "@/components/rooms/RoomTypeCard";
import { exteriorImage } from "@/data/siteMedia";
import { Car, Coffee, Mountain, Wifi } from "lucide-react";

export const Route = createFileRoute("/_site/")({
  loader: async () => ({
    roomTypes: await listRoomTypes({ data: {} }),
    reviews: await listReviews({ data: { limit: 6 } }),
  }),
  component: HomePage,
  head: () => ({
    meta: [
      { title: "Алтай Номад — Зочид буудал, Улаанбаатар" },
      {
        name: "description",
        content:
          "Тал нутгийн тайван мэдрэмжээр бүтсэн зочид буудал. Өрөөний төрлүүд, үнэ, онлайнаар захиалах.",
      },
    ],
  }),
});

const features = [
  {
    icon: Wifi,
    title: "Хурдан интернет",
    text: "Бүх өрөөнд 100 Mbps Wi-Fi, ажлын булантай.",
  },
  {
    icon: Coffee,
    title: "Өглөөний цай",
    text: "Өдөр бүр 07:00–10:30, тал нутгийн бүтээгдэхүүнээр.",
  },
  {
    icon: Mountain,
    title: "Тайван байршил",
    text: "Төв талбайгаас 6 минут алхаж, чимээгүй гудамжинд.",
  },
  {
    icon: Car,
    title: "Машины зогсоол",
    text: "Зочдод үнэгүй, хаалттай зогсоол, цахилгаан цэнэглэгчтэй.",
  },
];

function HomePage() {
  const { roomTypes, reviews } = Route.useLoaderData();

  return (
    <>
      <Hero />

      <section className="container-page py-20 md:py-28">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="eyebrow">Өрөөний төрөл</p>
            <h2 className="mt-3 max-w-xl text-3xl leading-tight md:text-5xl">
              Аялалд тань тохирох зай
            </h2>
          </div>
          <Link
            to="/rooms"
            className="text-sm text-primary underline-offset-4 transition-colors hover:underline"
          >
            Бүх өрөөг үзэх →
          </Link>
        </div>

        {roomTypes.length === 0 ? (
          <p className="mt-12 text-sm text-muted-foreground">
            Өрөөний төрөл одоогоор бүртгэгдээгүй байна.
          </p>
        ) : (
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {roomTypes.slice(0, 4).map((roomType) => (
              <RoomTypeCard key={roomType.id} roomType={roomType} />
            ))}
          </div>
        )}
      </section>

      <section className="border-y border-border/70 bg-secondary/40">
        <div className="container-page grid gap-10 py-20 md:grid-cols-2 md:py-24">
          <div>
            <p className="eyebrow">Буудлын тухай</p>
            <h2 className="mt-3 text-3xl leading-tight md:text-4xl">
              Чимээгүй, дулаан, бодит материал
            </h2>
            <p className="mt-6 max-w-md text-sm leading-relaxed text-muted-foreground">
              Эсгий, хусан мод, гараар нэхсэн ноос — дотоодын урчуудтай хамтран
              бүтээсэн дотоод засал. Лоббид өдөржин кофе, оройдоо тал нутгийн
              аялгуутай чимээгүй хөгжим.
            </p>
            <div className="mt-10 grid gap-6 sm:grid-cols-2">
              {features.map((feature) => (
                <div key={feature.title}>
                  <feature.icon className="h-5 w-5 text-primary" strokeWidth={1.5} />
                  <p className="mt-3 text-sm font-medium text-foreground">{feature.title}</p>
                  <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                    {feature.text}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="relative min-h-[320px] overflow-hidden rounded-2xl">
            <Image
              src={exteriorImage}
              alt="Алтай Номад зочид буудлын барилга"
              className="absolute inset-0 h-full w-full"
              originWidth={1200}
              originHeight={1500}
            />
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-black/50 to-transparent" />
            <p className="absolute bottom-6 left-6 max-w-[220px] text-sm text-white">
              Оройн гэрэлд улайссан фасад — Улаанбаатар, 11-р хороолол.
            </p>
          </div>
        </div>
      </section>

      <Testimonials reviews={reviews} roomTypes={roomTypes} />

      <section className="container-page py-20 md:py-28">
        <div className="rounded-3xl bg-[#211c16] px-8 py-14 text-center md:px-16 md:py-20">
          <p className="text-[11px] uppercase tracking-[0.24em] text-white/50">Шууд захиалга</p>
          <h2 className="mx-auto mt-4 max-w-2xl text-3xl leading-tight text-white md:text-4xl">
            Өдрөө сонгоод, шууд захиалаарай — зуучлагчийн хураамжгүй
          </h2>
          <Link
            to="/rooms"
            className="mt-8 inline-flex h-11 items-center rounded-full bg-[#ab4626] px-8 text-sm font-medium text-white transition-colors hover:bg-[#c1542f]"
          >
            Өрөө үзэх
          </Link>
        </div>
      </section>
    </>
  );
}